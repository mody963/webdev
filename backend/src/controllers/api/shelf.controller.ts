import type { Request, Response } from "express";
import type { FindOptionsWhere } from "typeorm";
import { Like } from "typeorm";

import { AppDataSource } from "../../data-source.js";
import { CoffeeBag } from "../../models/CoffeeBag.js";
import { TransferRequest } from "../../models/TransferRequest.js";
import { User } from "../../models/User.js";

const coffeeBagRepository = AppDataSource.getRepository(CoffeeBag);
const transferRepository = AppDataSource.getRepository(TransferRequest);
const userRepository = AppDataSource.getRepository(User);




export async function getAllCoffeeBags(req: Request, res: Response) {

    const filters: FindOptionsWhere<CoffeeBag> = {};

    // Filter by owner
    if (req.query.ownerId !== undefined) {

        const ownerId = Number(req.query.ownerId);

        if (!Number.isInteger(ownerId) || ownerId <= 0) {
            res.status(400).json({
                message: "Invalid owner ID"
            });
            return;
        }

        filters.owner = {
            id: ownerId
        };
    }

    // Partial filtering by bean
    if (typeof req.query.bean === "string") {

        filters.bean = Like(`%${req.query.bean}%`);
    }

    const coffeeBags = await coffeeBagRepository.find({
        where: filters,
        relations: {
            owner: true
        }
    });

    res.json(coffeeBags);
}

export async function getSingleCoffeeBag(req: Request, res: Response) {

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({
            message: "Invalid coffee bag ID"
        });
        return;
    }

    const coffeeBag = await coffeeBagRepository.findOne({
        where: { id },
        relations: {
            owner: true
        }
    });

    if (!coffeeBag) {
        res.status(404).json({
            message: "Coffee bag not found"
        });
        return;
    }

    res.json(coffeeBag);
}

export async function getAllTransferRequests(
    req: Request,
    res: Response
) {
    if (!req.user) {
        res.status(401).json({
            message: "Authentication required"
        });
        return;
    }

    const userId = req.user.id;

    const filters: FindOptionsWhere<TransferRequest>[] = [];

    if (req.user.role !== "admin") {
        filters.push({
            sender: { id: userId }
        });

        filters.push({
            recipient: { id: userId }
        });
    }

    const transferRequests = await transferRepository.find({
        where: filters,
        relations: {
            bag: true,
            sender: true,
            recipient: true
        }
    });

    res.json(transferRequests);
}

export async function createTransferRequest(req: Request, res: Response) {

    if (!req.user) {
        res.status(401).json({
            message: "Authentication required"
        });
        return;
        }

    const bagId = Number(req.body?.bagId);
    const senderId = req.user.id;
    const recipientId = Number(req.body?.recipientId);

    // Validate IDs
    if (
        !Number.isInteger(bagId) || bagId <= 0 ||
        !Number.isInteger(senderId) || senderId <= 0 ||
        !Number.isInteger(recipientId) || recipientId <= 0
    ) {
        res.status(400).json({
            message: "All IDs must be valid positive integers"
        });
        return;
    }

    // Retrieve models
    const coffeeBag = await coffeeBagRepository.findOne({
        where: { id: bagId },
        relations: { owner: true }
    });

    const sender = await userRepository.findOneBy({
        id: senderId
    });

    const recipient = await userRepository.findOneBy({
        id: recipientId
    });

    // Validate models
    if (!coffeeBag || !sender || !recipient) {
        res.status(404).json({
            message: "Coffee bag or user not found"
        });
        return;
    }

    // Prevent transferring to yourself
    if (sender.id === recipient.id) {
        res.status(400).json({
            message: "Cannot transfer to yourself"
        });
        return;
    }

    // Check ownership
    if (coffeeBag.owner?.id !== sender.id) {
        res.status(403).json({
            message: "Sender does not own this coffee bag"
        });
        return;
    }

    // Prevent duplicate transfers
    const existingTransfer = await transferRepository.findOne({
        where: {
            bag: { id: coffeeBag.id }
        }
    });

    if (existingTransfer) {
        res.status(409).json({
            message: "Transfer request already exists"
        });
        return;
    }

    // Create transfer using models
    const transfer = new TransferRequest(
        coffeeBag,
        sender,
        recipient
    );

    const savedTransfer = await transferRepository.save(transfer);

    res.status(201).json(savedTransfer);
}

export async function deleteTransferRequest(req: Request, res: Response){
    if (!req.user) {
        res.status(401).json({
            message: "Authentication required"
        });
        return;
    }

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({
            message: "Invalid transfer ID"
        });
        return;
    }

    const transfer = await transferRepository.findOne({
        where: { id },
        relations: {
            sender: true
        }
    });

    if (!transfer) {
        res.status(404).json({
            message: "Transfer request not found"
        });
        return;
    }

    // Authorization
    if (
        transfer.sender.id !== req.user.id &&
        req.user.role !== "admin"
    ) {
        res.status(403).json({
            message: "You cannot delete this transfer"
        });
        return;
    }

    const result = await transferRepository.delete(id);

    if (result.affected === 0) {
        res.status(404).json({
            message: "Transfer request not found"
        });
        return;
    }

    res.status(200).json({
        message: "Transfer request successfully deleted"
    });
}

