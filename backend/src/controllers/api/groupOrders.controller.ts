import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { GroupOrder, GroupOrderStatus } from "../../models/GroupOrder.js";
import { updateOrderStatuses } from "../groupOrder.controller.js";
import { MoreThanOrEqual, type FindOptionsWhere } from "typeorm";
import { Bean } from "../../models/Bean.js";
import { User, UserRole  } from "../../models/User.js";
import { GroupOrderShare } from "../../models/GroupOrderShare.js";
import type {CreateGroupOrderDto, GroupOrderShareDto, GroupOrderResponseDto, GroupOrderShareResponseDto} from "../../dtos/groupOrder.dto.js";
import { validateCreateGroupOrder, validateGroupOrderShare } from "../../dtos/groupOrder.dto.js";

const groupOrderRepository = AppDataSource.getRepository(GroupOrder);
const beanRepository = AppDataSource.getRepository(Bean);
const userRepository = AppDataSource.getRepository(User);
const shareRepository = AppDataSource.getRepository(GroupOrderShare);

// bepalen welke gegevens er teruggegeven worden aan de frontend
function formatGroupOrder(order: GroupOrder): GroupOrderResponseDto {
    return {
        id: order.id,
        bean: order.bean,
        starter: {id: order.starter.id, name: order.starter.name},
        minimumGrams: order.minimumGrams,
        closingDate: order.closingDate,
        status: order.status,
        shares: order.shares?.map(share => ({
            id: share.id,
            grams: share.grams,
            member: {id: share.member.id, name: share.member.name}
        })) ?? []
    };
}

async function getAllGroupOrders(req: Request, res: Response) 
{
    await updateOrderStatuses();

    const filters: FindOptionsWhere<GroupOrder> = {};

    if (req.query.status !== undefined) 
        {
            const status = req.query.status;

            if (typeof status !== "string" || !Object.values(GroupOrderStatus).includes(status as GroupOrderStatus)) 
                {
                    res.status(400).json({message: "Invalid group order status"});
                    return;
                }

            filters.status = status as GroupOrderStatus;
        }


    if (req.query.minimumGrams !== undefined) 
    {
        const minimumGrams = Number(req.query.minimumGrams);

        if (!Number.isInteger(minimumGrams) || minimumGrams <= 0) {res.status(400).json({message: "Invalid minimumGrams"});return;}

        filters.minimumGrams = MoreThanOrEqual(minimumGrams);
    }

    const groupOrders = await groupOrderRepository.find({
    where: filters,
    relations: {bean: true, starter: true, shares: {member: true}},
    select: {starter: {id: true, name: true}, shares: {id: true, grams: true, member: {id: true, name: true}}}
    });

    res.json(groupOrders.map(formatGroupOrder));
}



async function getGroupOrderById(req: Request, res: Response) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) { res.status(400).json({ message: "Invalid GroupOrder ID"}); 
    return;
    }

    await updateOrderStatuses();

    const groupOrder = await groupOrderRepository.findOne({
        where: { id },
        relations: {bean: true, starter: true, shares: {member: true}},
        select: {starter: {id: true, name: true}, shares: {id: true, grams: true, member: {id: true, name: true}}}});

    if (!groupOrder) { res.status(404).json({ message: "GroupOrder not found"});return;}

        res.json(formatGroupOrder(groupOrder));
}

async function createGroupOrder(req: Request, res: Response) {

    const { beanId, minimumGrams, closingDate } = req.body ?? {};

    // controleren of de gebruiker is ingelogd
    if (!req.user) {
            res.status(401).json({message: "Authentication required"});
        return;
    }

    // controleren of de meegegeven gegevens geldig zijn
    if (!Number.isInteger(beanId) || beanId <= 0 ||
        !Number.isInteger(minimumGrams) || minimumGrams <= 0 ||
        typeof closingDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(closingDate)) {
        res.status(400).json({message: "Invalid group order data"});
        return;
    }

    // controleren of de datum daadwerkelijk bestaat
    const date = new Date(closingDate);

    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== closingDate) {
        res.status(400).json({message: "Invalid closing date"});
        return;
    }

    // controleren of de sluitingsdatum in de toekomst ligt
    const today = new Date().toISOString().split("T")[0]!;

    if (closingDate <= today) { 
        res.status(400).json({message: "Closing date must be in the future"});
        return; 
    }

    // controleren of de bean bestaat
    const bean = await beanRepository.findOneBy({id: beanId});

    if (!bean) {
        res.status(404).json({message: " Bean not found"});
        return;
    }

    // starter ophalen dmv het token
    const starter = await userRepository.findOneBy({id: req.user.id});

    if (!starter) {
        res.status(404).json({message: "User not found"});
        return;
    }

    // nieuwe grouporder aanmaken en opslaan
    const groupOrder = new GroupOrder(bean, starter, minimumGrams, closingDate);

    const savedGroupOrder = await groupOrderRepository.save(groupOrder); 

    res.status(201).json(formatGroupOrder(savedGroupOrder));
}


async function addOrUpdateShare(req: Request, res: Response) {

    const orderId = Number(req.params.id);
    const { grams } = req.body ?? {};

    if (!req.user) { 
        res.status(401).json({message: "Authentication required"});
        return;
    }

    // controleren of de meeg  egeven gegevens geldig zijn
    if (!Number.isInteger(orderId) || orderId <= 0 ||
        !Number.isInteger(grams) || grams <= 0) {
        res.status(400).json({message: "Invalid share data"});
        return;
    }

    await updateOrderStatuses();

    // controleren of de grouporder bestaad
    const groupOrder = await groupOrderRepository.findOneBy({id: orderId});

    if (!groupOrder) {
        res.status(404).json({message: "Group order not found"});
        return;
    }

    const today = new Date().toISOString().split("T")[0]!;

    // controleren of de grouporder nog open  is  
    if (groupOrder.status !== GroupOrderStatus.OPEN || groupOrder.closingDate <= today) {
        res.status(409).json({message: "Group order is no longer open"});
        return;
    }

    const member = await userRepository.findOneBy({id: req.user.id});

    if (!member) {
        res.status(404).json({message: "Member not found"});
        return;
    }

    // controleren of de user al deelneemt aan deze grouporder
    let share = await shareRepository.findOne({
        where: {groupOrder: {id: orderId}, member: {id: member.id}}
    });

    const isNewShare = !share;  

    // bestaande share aanpassen of een nieuwe aanmaken
    if (share) {share.grams = grams;}
    else {share = new GroupOrderShare(grams, groupOrder, member);}

    const savedShare = await shareRepository.save(share);
 
    res.status(isNewShare ? 201 : 200).json({
        id: savedShare.id,
        grams: savedShare.grams,
        groupOrderId: groupOrder.id,
        member: {id: member.id, name: member.name}
    }); 
} 

async function cancelGroupOrder(req: Request, res: Response) {

    const orderId = Number(req.params.id);

    if (!req.user) {
        res.status(401).json({message: "Authentication required"});
        return;
    }

    // controleren of het id geldig is
    if (!Number.isInteger(orderId) || orderId <= 0) {
        res.status(400).json({message: "Invalid group order ID"});
        return;
    }

    await updateOrderStatuses();

    // grouporder ophalen incl de starter
    const groupOrder = await groupOrderRepository.findOne({
        where: {id: orderId},
        relations: {starter: true},
        select: {starter: {id: true}}
    });

    if (!groupOrder) {
        res.status(404).json({message: "Group order not found"});
        return;
    }

    // alleen de starter of admin mag de grouporder annuleren
    if (groupOrder.starter.id !== req.user.id && req.user.role !== UserRole.ADMIN) {
        res.status(403).json({message: "You cannot cancel this group order"});
        return;
    }

    const today = new Date().toISOString().split("T")[0]!;

    // controleren of de grouporder nog open is
    if (groupOrder.status !== GroupOrderStatus.OPEN || groupOrder.closingDate <= today) {
        res.status(409).json({message: "Group order is no longer open"});
        return;
    }

    // status van de grouporder aanpassen
    const result = await groupOrderRepository.update(
        {id: orderId, status: GroupOrderStatus.OPEN},
        {status: GroupOrderStatus.CANCELLED}
    );

    if (result.affected === 0) {
        res.status(409).json({message: "Group order is no longer open"});
        return;
    }

    res.status(200).json({message: "Group order successfully cancelled"});
}


export { getAllGroupOrders, getGroupOrderById, createGroupOrder, addOrUpdateShare, cancelGroupOrder };