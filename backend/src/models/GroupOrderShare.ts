import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, Unique} from "typeorm";
import {GroupOrder} from "./GroupOrder.js";
import { User } from "./User.js";

@Entity()

//  zorgt dat zelfde waarde niet meerdere malen in de db komt. 
@Unique(["groupOrder", "member"])
export class GroupOrderShare{

    @PrimaryGeneratedColumn()
    id!: number;

    @Column("integer")
    grams: number;


    // meerdere shares bij 1 order
    @ManyToOne(()=> GroupOrder, order => order.shares, {nullable: false})
    groupOrder: GroupOrder;

    // de share maar gekoppeld aan 1 gebruiker. 
    @ManyToOne(() => User, {nullable: false})
    member: User;

    constructor(
    grams: number,
    groupOrder: GroupOrder,
    member: User
)   {
        this.grams = grams;
        this.groupOrder = groupOrder;
        this.member = member;
    }

}