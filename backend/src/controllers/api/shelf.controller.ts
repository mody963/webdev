import type { Request, Response } from "express";
import type { FindOptionsWhere } from "typeorm";
import { Like } from "typeorm";

import { AppDataSource } from "../../data-source.js";
import { CoffeeBag } from "../../models/CoffeeBag.js";
import { TransferRequest } from "../../models/TransferRequest.js";
import { User } from "../../models/User.js";
import { Bean } from "../../models/Bean.js";

import type {
    CreateTransferRequestDto,
    CoffeeBagResponseDto,
    UpdateCoffeeBagDto,
    TransferRequestResponseDto,
    CreateCoffeeBagDto
} from "../../dtos/shelf.dto.js";

import {
    validateCreateCoffeeBag,
    validateUpdateCoffeeBag,
    validateCreateTransferRequest
} from "../../dtos/shelf.dto.js";

import type { UserResponseDto } from "../../dtos/user.dto.js";

const coffeeBagRepository = AppDataSource.getRepository(CoffeeBag);
const transferRepository = AppDataSource.getRepository(TransferRequest);
const userRepository = AppDataSource.getRepository(User);
const beanRepository = AppDataSource.getRepository(Bean);

function toPublicUser(user: User): UserResponseDto {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
    };
}

function toCoffeeBagResponse(bag: CoffeeBag): CoffeeBagResponseDto {
    return {
        id: bag.id,
        beanId: bag.bean.id,
        bean: bag.bean.name,
        roaster: bag.bean.roaster,
        grams: bag.grams,
        dayOfArrival: bag.dayOfArrival,
        bagFreshness: bag.bagFreshness,
        finished: bag.finished,
        owner: bag.owner ? toPublicUser(bag.owner) : undefined
    };
}

function toTransferResponse(transfer: TransferRequest): TransferRequestResponseDto {
    return {
        id: transfer.id,
        bag: toCoffeeBagResponse(transfer.bag),
        sender: toPublicUser(transfer.sender),
        recipient: toPublicUser(transfer.recipient)
    };
}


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

        filters.bean = {
            name: Like(`%${req.query.bean}%`)
        };
    }

    const coffeeBags = await coffeeBagRepository.find({
        where: filters,
        relations: {
            owner: true,
            bean: true
        }
    });

    res.json(coffeeBags.map(toCoffeeBagResponse));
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
            owner: true,
            bean: true
        }
    });

    if (!coffeeBag) {
        res.status(404).json({
            message: "Coffee bag not found"
        });
        return;
    }

    res.json(toCoffeeBagResponse(coffeeBag));
}

export async function createCoffeeBag(req: Request, res: Response) {

    if (!req.user) {
        res.status(401).json({
            message: "Authentication required"
        });
        return;
    }

    // Validate request body
    const validation = validateCreateCoffeeBag(req.body);

    if (!validation.isValid) {
        res.status(400).json({
            errors: validation.errors
        });
        return;
    }

    const dto: CreateCoffeeBagDto = req.body;

    // Retrieve owner
    const owner = await userRepository.findOneBy({
        id: req.user.id
    });

    if (!owner) {
        res.status(404).json({
            message: "User not found"
        });
        return;
    }

    // Retrieve bean
    const bean = await beanRepository.findOneBy({
        id: dto.beanId
    });

    if (!bean) {
        res.status(404).json({
            message: "Bean not found"
        });
        return;
    }

    // Create coffee bag
    const coffeeBag = new CoffeeBag(
        owner,
        bean,
        dto.grams,
        dto.dayOfArrival
    );

    const savedCoffeeBag = await coffeeBagRepository.save(coffeeBag);

    res.status(201).json(toCoffeeBagResponse(savedCoffeeBag));
}

export async function updateCoffeeBag(req: Request, res: Response) {

    if (!req.user) {
        res.status(401).json({
            message: "Authentication required"
        });
        return;
    }

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({
            message: "Invalid coffee bag ID"
        });
        return;
    }

    // Validate request body
    const validation = validateUpdateCoffeeBag(req.body);

    if (!validation.isValid) {
        res.status(400).json({
            errors: validation.errors
        });
        return;
    }

    const dto: UpdateCoffeeBagDto = req.body;

    // Retrieve coffee bag
    const coffeeBag = await coffeeBagRepository.findOne({
        where: { id },
        relations: {
            owner: true,
            bean: true
        }
    });

    if (!coffeeBag) {
        res.status(404).json({
            message: "Coffee bag not found"
        });
        return;
    }

    // Check ownership
    if (coffeeBag.owner?.id !== req.user.id) {
        res.status(403).json({
            message: "You cannot update this coffee bag"
        });
        return;
    }

    // Update provided fields
    if (dto.finished !== undefined) {
        coffeeBag.finished = dto.finished;
    }

    const updatedCoffeeBag = await coffeeBagRepository.save(coffeeBag);

    res.status(200).json(toCoffeeBagResponse(updatedCoffeeBag));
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
        where: req.user.role === "admin" ? {} : filters,
        relations: {
            bag: {
                bean: true,
                owner: true
            },
            sender: true,
            recipient: true
        }
    });

    res.json(transferRequests.map(toTransferResponse));
}

export async function getTransferRecipients(req: Request, res: Response) {

    const users = await userRepository.find({
        select: {
            id: true,
            name: true
        }
    });

    res.json(users);
}

export async function createTransferRequest(req: Request, res: Response) {

    if (!req.user) {
        res.status(401).json({
            message: "Authentication required"
        });
        return;
    }

    // Validate request body
    const validation = validateCreateTransferRequest(req.body);

    if (!validation.isValid) {
        res.status(400).json({
            errors: validation.errors
        });
        return;
    }

    // Create DTO
    const dto: CreateTransferRequestDto = req.body;

    const bagId = dto.bagId;
    const senderId = req.user.id;
    const recipientId = dto.recipientId;

    // Retrieve models
    const coffeeBag = await coffeeBagRepository.findOne({
        where: { id: bagId },
        relations: {
            owner: true,
            bean: true
        }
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

    res.status(201).json(toTransferResponse(savedTransfer));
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