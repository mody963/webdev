import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn
} from "typeorm";

import { User } from "./User.js";
import { Bean } from "./Bean.js";

@Entity()
export class CoffeeBag {

    @PrimaryGeneratedColumn()
    id!: number;

    @ManyToOne(() => User, (user) => user.coffeeBags, {
        nullable: false
    })
    @JoinColumn({ name: "owner" })
    owner: User;

    @ManyToOne(() => Bean, {
        nullable: false
    })
    @JoinColumn({ name: "beanId" })
    bean: Bean;

    @Column("integer")
    grams: number;

    @Column("date")
    dayOfArrival: string;

    @Column("boolean", { default: false })
    finished: boolean;

    constructor(
        owner: User,
        bean: Bean,
        grams: number,
        dayOfArrival: string
    ) {
        this.owner = owner;
        this.bean = bean;
        this.grams = grams;
        this.dayOfArrival = dayOfArrival;
        this.finished = false;
    }

    get bagFreshness(): string {
        const arrivalDate = new Date(this.dayOfArrival);

        const expirationDate = new Date(arrivalDate.getTime());

        expirationDate.setUTCDate(
            expirationDate.getUTCDate() +
            this.bean.freshnessWindow * 7
        );

        return new Date() < expirationDate
            ? "Fresh"
            : "Past its best";
    }
}