import {
    Entity,
    PrimaryGeneratedColumn,
    OneToOne,
    ManyToOne,
    JoinColumn
} from "typeorm";

import { CoffeeBag } from "./CoffeeBag.js";
import { User } from "./User.js";

@Entity()
export class TransferRequest {

    @PrimaryGeneratedColumn()
    id!: number;

    @OneToOne(() => CoffeeBag, { nullable: false })
    @JoinColumn({ name: "bag" })
    bag: CoffeeBag;

    @ManyToOne(() => User, { nullable: false })
    @JoinColumn({ name: "sender" })
    sender: User;

    @ManyToOne(() => User, { nullable: false })
    @JoinColumn({ name: "recipient" })
    recipient: User;

    constructor(
        bag: CoffeeBag,
        sender: User,
        recipient: User
    ) {
        this.bag = bag;
        this.sender = sender;
        this.recipient = recipient;
    }
}