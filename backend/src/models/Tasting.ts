import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne } from "typeorm";
import { CuppingScore } from "./CuppingScore.js";
import { TastingAttendee } from "./TastingAttendee.js";
import { User } from "./User.js";
import { TastingLineupItem } from "./TastingLineupItem.js";


export enum TastingStatus {
  ACTIVE = "active",
  COMPLETED = "completed",
  CANCELLED = "cancelled",
}

@Entity()
export class Tasting {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column("text")
  title: string;

  @ManyToOne(() => User, { nullable: false })
  host: User;

  @Column("text")
  dateTime: string;

  @Column("integer")
  capacity: number;

  @Column("text")
  status: TastingStatus;

  // Relatie: Eén tasting heeft meerdere deelnemers (confirmed én waiting list)
  @OneToMany(() => TastingAttendee, (attendee) => attendee.tasting)
  attendees?: TastingAttendee[];

  // Relatie: Eén tasting heeft meerdere cupping scores
  @OneToMany(() => CuppingScore, (score) => score.tasting)
  scores?: CuppingScore[];

  //Eén tasting kan meerdere beans in de line-up hebben.
  @OneToMany(() => TastingLineupItem,item => item.tasting)
  lineupItems!: TastingLineupItem[];

  constructor(
    title: string,
    host: User,
    dateTime: string,
    capacity: number,
    status: TastingStatus = TastingStatus.ACTIVE
  ) {
    this.title = title;
    this.host = host;
    this.dateTime = dateTime;
    this.capacity = capacity;
    this.status = status;
  }
}