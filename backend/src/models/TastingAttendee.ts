import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { Tasting } from "./Tasting.js";
import { User } from "./User.js";

export enum AttendeeStatus {
  CONFIRMED = "confirmed",
  WAITING = "waiting",
}

@Entity()
export class TastingAttendee {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column("text")
  status: AttendeeStatus;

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