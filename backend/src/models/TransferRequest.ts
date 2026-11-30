import {
    Entity,
    PrimaryGeneratedColumn,
    Column
} from "typeorm";

@Entity()
export class TransferRequest {

    @PrimaryGeneratedColumn()
    id!: number;

    @Column("integer")
    bagId!: number; // moduleren. relatie is OnetoOne

    @Column("integer")
    senderId!: number; // relatie naar user manytomany

    @Column("integer")
    recipientId!: number; // relatie naar user manytomany
}