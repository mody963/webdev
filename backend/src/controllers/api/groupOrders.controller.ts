import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { GroupOrder } from "../../models/GroupOrder.js";
import { updateOrderStatuses } from "../groupOrder.controller.js";
import { MoreThanOrEqual } from "typeorm";

const groupOrderRepository = AppDataSource.getRepository(GroupOrder);

async function getAllGroupOrders(req: Request, res: Response) 
{
    await updateOrderStatuses();

    const filters: any = {};

    if (req.query.status) {filters.status = req.query.status;}


        if (req.query.minimumGrams !== undefined) {
        const minimumGrams = Number(req.query.minimumGrams);

        if (!Number.isFinite(minimumGrams) || minimumGrams <= 0) {res.status(400).json({message: "Invalid minimumGrams"});return;}

        filters.minimumGrams = MoreThanOrEqual(minimumGrams);}

    const groupOrders = await groupOrderRepository.find({
        where: filters,
        relations: {shares: { member: true}},
        select: {shares: { id: true, grams: true, member: { id: true, name: true}}}
    });

    res.json(groupOrders.map(order => ({...order, shares: order.shares?.map(share => ({ id: share.id, grams: share.grams, member: { id: share.member?.id, name: share.member?.name}}))})));
}



async function getGroupOrderById(req: Request, res: Response) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) { res.status(400).json({ message: "Invalid GroupOrder ID"}); 
    return;
    }

    await updateOrderStatuses();

    const groupOrder = await groupOrderRepository.findOne({
        where: { id },
        relations: {shares: { member: true}},
        select: { shares: { id: true, grams: true, member: { id: true, name: true}}}});

    if (!groupOrder) { res.status(404).json({ message: "GroupOrder not found"});return;}

    res.json({...groupOrder, shares: groupOrder.shares?.map(share => ({ id: share.id, grams: share.grams, member: {id: share.member?.id, name: share.member?.name}}))});}

export { getAllGroupOrders, getGroupOrderById };