// net zoals mo de database entery temporery aangemaakt
// DATABASE ENTITY TEMPORARY
import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, JoinColumn } from "typeorm";
import { Bean } from "./Bean.js";
import { User } from "./User.js";
import { GroupOrderShare } from "./GroupOrderShare.js";

export enum GroupOrderStatus {
    OPEN = "open",
    PLACED = "placed",
    FAILED = "failed",
    CANCELLED = "cancelled",
}

// @entity verteld orm dat de class een database tabel represent
@Entity()
export class GroupOrder {

    // zorgt ervoor dat het automatisch een unice id krijgt(drm ook nie in constructor want onnodig)8uuyhggfgv 
    @PrimaryGeneratedColumn()
    id!: number;

    // zegt wat er al colom in de db komt. 
    @ManyToOne(() => Bean, { nullable: false })
    @JoinColumn({ name: "beanId" })
    bean: Bean;

    @ManyToOne(() => User, { nullable: false })
    @JoinColumn({ name: "starterId" })
    starter: User;

    @Column("integer")
    minimumGrams: number;

    @Column("text")
    closingDate: string;

    @Column("text")
    status: GroupOrderStatus; // maken van een enum/ model of iets bij status in plaats van hardgecodeerde statussen. 

    @OneToMany(() => GroupOrderShare, share => share.groupOrder)
    shares?: GroupOrderShare[];

    constructor(
        bean: Bean,
        starter: User,
        minimumGrams: number,
        closingDate: string
    ) {
        this.bean = bean;
        this.starter = starter;
        this.minimumGrams = minimumGrams;
        this.closingDate = closingDate;
        this.status = GroupOrderStatus.OPEN;;
    }
}



/*

    ! is zodat TypeScript niet zijkt dat ze nog geen beginwaarde hebben
*/
