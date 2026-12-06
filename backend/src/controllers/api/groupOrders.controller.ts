import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { GroupOrder } from "../../models/GroupOrder.js";
import { updateOrderStatuses } from "../groupOrder.controller.js";

const groupOrderRepository = AppDataSource.getRepository(GroupOrder);

async function getAllGroupOrders(req: Request, res: Response) 
{
    await updateOrderStatuses();

    const groupOrders = await groupOrderRepository.find({
        relations: {shares: { member: true}},
        select: {shares: { id: true, grams: true, member: { id: true, name: true}}}
    });

    res.json(groupOrders);
}

export { getAllGroupOrders };