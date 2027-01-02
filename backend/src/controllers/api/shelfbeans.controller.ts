import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { Bean } from "../../models/Bean.js";

const beanRepository = AppDataSource.getRepository(Bean);

export async function getAvailableBeans(req: Request, res: Response) {

    const beans = await beanRepository.find({
        select: {
            id: true,
            name: true,
            roaster: true
        }
    });

    res.json(beans);
}