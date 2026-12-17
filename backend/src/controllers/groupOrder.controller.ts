import type { Request, Response } from 'express';
import { AppDataSource } from "../data-source.js";
import { GroupOrder, GroupOrderStatus} from "../models/GroupOrder.js";
import { GroupOrderShare } from '../models/GroupOrderShare.js';
import { User, UserRole } from "../models/User.js";
import { Bean } from "../models/Bean.js";
import { MoreThanOrEqual, type FindOptionsWhere } from "typeorm";

const groupOrderRepository = AppDataSource.getRepository(GroupOrder);
const shareRepository = AppDataSource.getRepository(GroupOrderShare);
const userRepository = AppDataSource.getRepository(User);
const beanRepository = AppDataSource.getRepository(Bean);

async function updateOrderStatuses() {


    // yyyy-mm-dd (net zoals bij de closing date)
    const today = new Date().toISOString().split("T")[0]!;

    const orders = await groupOrderRepository.find({where: { status: GroupOrderStatus.OPEN },relations: { shares: true }});
    
    for (const order of orders) {

        if (order.closingDate <= today) {

            // hoeveel heid gram van de openstaande dingen optellen. 
            const totalGrams = (order.shares || []).reduce((total, share) => total + share.grams, 0);

            if (totalGrams >= order.minimumGrams) 
            {
                order.status = GroupOrderStatus.PLACED;
            } 
            else 
            {
                order.status = GroupOrderStatus.FAILED;
            }

            await groupOrderRepository.update(
            { id: order.id, status: GroupOrderStatus.OPEN },
            { status: order.status });
        }
    }
}

async function showGroupOrders(req: Request, res: Response) {
    // haalt de grouporders op uit de db met .find() beetje t zelfde als SELECT * FROM group_order
    await updateOrderStatuses();
    const groupOrders = await groupOrderRepository.find({relations: {bean: true,starter: true,shares: {member: true}},
        select: {starter: {id: true,name: true},
            shares: {id: true,grams: true,
                member: {id: true,name: true}}}});
    res.render("group-orders", { groupOrders });
}

async function showSingleGroupOrder(req: Request, res: Response)
{
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0)
    {
        res.status(400).send("Invalid group order ID");
        return;
    }

    await updateOrderStatuses();
    
    const groupOrder = await groupOrderRepository.findOne({where: { id },
        relations: {bean: true,starter: true,shares: {member: true}},
        select: {starter: {id: true,name: true},
            shares: {id: true,grams: true,
                member: {id: true,name: true}}}});

    if (!groupOrder)
    {
        res.status(404).send("Group order not found")
        return;
    }

    res.render("group-order-detail", {groupOrder});
}

async function showAddGroupOrderPage(req: Request, res: Response) {
    const beans = await beanRepository.find({select: { id: true, name: true, roaster: true },order: { name: "ASC" }});
    res.render("add-group-order", { beans, message: null });
}

async function handleAddGroupOrder(req: Request, res: Response) {
    const data = req.body;
    // onderdeel stap 7 voeg of gegevens geldig zijn voor database structuur. 
    const beanId = Number(data.beanId);
    const starterId = Number(data.starterId);
    const minimumGrams = Number(data.minimumGrams);
    const closingDate = data.closingDate;

    if (!Number.isInteger(beanId) || beanId <= 0 || !Number.isInteger(starterId) || starterId <= 0 || !Number.isInteger(minimumGrams) || minimumGrams <= 0 ||!closingDate)
        {
            res.status(400).send("Invalid group order data");
            return;
        }

    const bean = await beanRepository.findOneBy({id: beanId});

    if (!bean)
    {
        res.status(404).send("Bean not found");
        return;
    }

    const starter = await userRepository.findOneBy({id: starterId});

    if (!starter)
    {
        res.status(404).send("User not found");
        return;
    }
    // Create en add the new group order
    const groupOrder = new GroupOrder(
        bean,
        starter,
        minimumGrams,
        closingDate
    );
    await groupOrderRepository.save(groupOrder);

    res.redirect(303, `/grouporder/${groupOrder.id}`);
}


async function handleAddShare(req: Request, res: Response) {
    const orderId = Number(req.params.id);
    const memberId = Number(req.body.memberId);
    const grams = Number(req.body.grams);


    if (
        !Number.isInteger(orderId) || orderId <= 0 ||
        !Number.isInteger(memberId) || memberId <= 0 ||
        !Number.isInteger(grams) || grams <= 0
    ) {
        res.status(400).send("Invalid share data");
        return;
    }

    await updateOrderStatuses();

    const groupOrder = await groupOrderRepository.findOneBy({id: orderId});

    if (!groupOrder) {
        res.status(404).send("Group order not found");
        return;
    }

    const today = new Date().toISOString().split("T")[0]!;

    if (
        groupOrder.status !== GroupOrderStatus.OPEN ||
        groupOrder.closingDate <= today
    ) {
        res.status(400).send("Group order is no longer open");
        return;
    }

    const member = await userRepository.findOne({where: { id: memberId }});

    if (!member)
        {
            res.status(404).send("Member not found");
            return;
        }

    let share = await shareRepository.findOne({
        where: {
            groupOrder: { id: orderId },
            member: { id: memberId }
        }
    });

    if (share) {share.grams = grams;} 
    else {share = new GroupOrderShare(grams, groupOrder, member);}

    await shareRepository.save(share);

    res.redirect(`/grouporder/${orderId}`);
}

async function handleCancelGroupOrder(req: Request, res: Response) {
    const orderId = Number(req.params.id);
    const memberId = Number(req.body.memberId);

    if (!Number.isInteger(orderId) || orderId <= 0 || !Number.isInteger(memberId) || memberId <= 0)
        {
            res.status(400).send("Invalid ID");
            return;
        }

    await updateOrderStatuses();

    const groupOrder = await groupOrderRepository.findOne({where: { id: orderId },
        relations: {starter: true},
        select: {starter: {id: true}}});

    if (!groupOrder)
        {
            res.status(404).send("Group order not found");
            return;
        }

    const member = await userRepository.findOneBy({id: memberId});

    if (!member)
        {
            res.status(404).send("Member not found");
            return;
        }

    // Controleerd of de order nog open is
    const today = new Date().toISOString().split("T")[0]!;

    if ( groupOrder.status !== GroupOrderStatus.OPEN || groupOrder.closingDate <= today)
        {
            res.status(400).send("Group order is no longer open");
            return;
        }

    // Alleen de starter of committee ding  mag annuleren
    if (groupOrder.starter.id !== member.id && member.role !== UserRole.ADMIN)
        {
            res.status(403).send("You cannot cancel this order");
            return;
        }

    const result = await groupOrderRepository.update({id: orderId,status: GroupOrderStatus.OPEN}, {status: GroupOrderStatus.CANCELLED});

    if (result.affected === 0)
        {
            res.status(409).send("Group order is no longer open");
            return;
        }

    res.redirect(`/grouporder/${orderId}`);
}


export { showGroupOrders, showAddGroupOrderPage, handleAddGroupOrder, showSingleGroupOrder, handleAddShare, updateOrderStatuses, handleCancelGroupOrder};
