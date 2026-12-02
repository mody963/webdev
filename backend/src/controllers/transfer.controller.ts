import type { Request, Response } from "express";

import { AppDataSource } from "../data-source.js";
import { TransferRequest } from "../models/TransferRequest.js";
import { CoffeeBag } from "../models/CoffeeBag.js";
import { User } from "../models/User.js";

const transferRepository =
    AppDataSource.getRepository(TransferRequest);

const coffeeBagRepository =
    AppDataSource.getRepository(CoffeeBag);

const userRepository =
    AppDataSource.getRepository(User);


function showAddTransferPage(req: Request, res: Response) {

    res.render("add-transfer", {
        message: null
    });
}


async function handleCreateTransfer(req: Request, res: Response) {

    const { bagId, senderId, recipientId } = req.body;

    // Validate input
    if (
        !Number.isInteger(Number(bagId)) || Number(bagId) <= 0 ||
        !Number.isInteger(Number(senderId)) || Number(senderId) <= 0 ||
        !Number.isInteger(Number(recipientId)) || Number(recipientId) <= 0
    ) {
        res.status(400).send("All IDs must be valid numbers");
        return;
    }

    // Retrieve models
    const coffeeBag = await coffeeBagRepository.findOne({
        where: { id: Number(bagId) },
        relations: { owner: true }
    });

    const sender = await userRepository.findOneBy({
        id: Number(senderId)
    });

    const recipient = await userRepository.findOneBy({
        id: Number(recipientId)
    });

    // Validate models
    if (!coffeeBag || !sender || !recipient) {
        res.status(404).send("Coffee bag or user not found");
        return;
    }

    // Prevent transferring to yourself
    if (sender.id === recipient.id) {
        res.status(400).send("Cannot transfer to yourself");
        return;
    }

    // Check ownership
    if (coffeeBag.owner?.id !== sender.id) {
        res.status(400).send("Sender does not own this coffee bag");
        return;
    }

    // Check for existing transfer
    const existingTransfer = await transferRepository.findOne({
        where: {
            bag: { id: coffeeBag.id }
        }
    });

    if (existingTransfer) {
        res.status(409).send("Transfer request already exists");
        return;
    }

    // Create transfer using models
    const transfer = new TransferRequest(
        coffeeBag,
        sender,
        recipient
    );

    await transferRepository.save(transfer);

    res.render("add-transfer", {
        message: "Transfer request successfully created!"
    });
}


async function handleDeleteTransfer(req: Request, res: Response) {

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        res.status(400).send("Invalid transfer ID");
        return;
    }

    const result = await transferRepository.delete(id);

    if (result.affected === 0) {
        res.status(404).send("Transfer request not found");
        return;
    }

    res.redirect("/shelf");
}


export {
    showAddTransferPage,
    handleCreateTransfer,
    handleDeleteTransfer
};