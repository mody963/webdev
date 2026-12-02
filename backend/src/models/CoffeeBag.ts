import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn
} from "typeorm";

import { User } from "./User.js";

@Entity()
export class CoffeeBag {

    @PrimaryGeneratedColumn()
    id!: number;

    @ManyToOne(() => User, (user) => user.coffeeBags, {
        nullable: false
    })
    @JoinColumn({ name: "owner" })
    owner: User;

    @Column("text")
    bean: string;

    @Column("text")
    roaster: string;

    @Column("integer")
    grams: number;

    @Column("text")
    bagFreshness: string;

    @Column("boolean", { default: false })
    finished: boolean;

    constructor(
        owner: User,
        bean: string,
        roaster: string,
        grams: number,
        bagFreshness: string
    ) {
        this.owner = owner;
        this.bean = bean;
        this.roaster = roaster;
        this.grams = grams;
        this.bagFreshness = bagFreshness;
        this.finished = false;
    }
}