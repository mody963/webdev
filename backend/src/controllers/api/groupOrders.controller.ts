import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { GroupOrder, GroupOrderStatus } from "../../models/GroupOrder.js";
import { updateOrderStatuses } from "../groupOrder.controller.js";
import { MoreThanOrEqual, type FindOptionsWhere } from "typeorm";
import { Bean } from "../../models/Bean.js";
import { User } from "../../models/User.js";

const groupOrderRepository = AppDataSource.getRepository(GroupOrder);
const beanRepository = AppDataSource.getRepository(Bean);
const userRepository = AppDataSource.getRepository(User);

// bepalen welke gegevens er teruggegeven worden aan de frontend
function formatGroupOrder(order: GroupOrder) {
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

export { getAllGroupOrders, getGroupOrderById, createGroupOrder };