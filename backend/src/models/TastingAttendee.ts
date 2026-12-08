import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, Unique } from "typeorm";
import { Tasting } from "./Tasting.js";
import { User } from "./User.js";

export enum AttendeeStatus {
  CONFIRMED = "confirmed",
  WAITING = "waiting",
}

// TastingAttendee: tussenentiteit vanwege status en signedUpAt.
@Entity()
@Unique(["user", "tasting"]) // Dubbele aanmeldingen voorkomen in de database
export class TastingAttendee {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column("text")
  status: AttendeeStatus;

  @CreateDateColumn() //TypeORM vult deze waarde automatisch in wanneer een nieuwe aanmelding wordt opgeslagen.
  signedUpAt!: Date; // Je hoeft dus niets aan je constructor of signup-controller toe te voegen. //nodig voor de FIFO-wachtlijst (First In, First Out).

  @ManyToOne(() => Tasting, (tasting) => tasting.attendees, {
    nullable: false,
    onDelete: "CASCADE",
  })
  tasting!: Tasting;

  @ManyToOne(() => User, (user) => user.tastingAttendances, {
    nullable: false,
    onDelete: "CASCADE",
  })
  user!: User;

  constructor(
    user: User,
    tasting: Tasting,
    status: AttendeeStatus = AttendeeStatus.CONFIRMED
  ) {
    this.user = user;
    this.tasting = tasting;
    this.status = status;
  }
}