import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { GroupOrder, GroupOrderStatus } from "../../models/GroupOrder.js";
import { updateOrderStatuses } from "../groupOrder.controller.js";
import { MoreThanOrEqual, type FindOptionsWhere } from "typeorm";

const groupOrderRepository = AppDataSource.getRepository(GroupOrder);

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

export { getAllGroupOrders, getGroupOrderById };