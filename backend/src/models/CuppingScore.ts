import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, Unique } from "typeorm";
import { Tasting } from "./Tasting.js";
import { TastingAttendee } from "./TastingAttendee.js";
import { TastingLineupItem } from "./TastingLineupItem.js";

//CuppingScore: beoordeling gekoppeld aan een aanmelding en lineup-item.
@Entity()
@Unique(["attendee", "lineupItem"])
export class CuppingScore {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column("real")
  points: number;

  @Column("text")
  remark: string;

  @ManyToOne(() => Tasting, (tasting) => tasting.scores, {
    nullable: false,
    onDelete: "CASCADE",
  })
  tasting!: Tasting;
  @ManyToOne(() => TastingAttendee, {
    nullable: false
  })
  attendee: TastingAttendee;

  @ManyToOne(() => TastingLineupItem, {
    nullable: false
  })
  lineupItem: TastingLineupItem;

  constructor(
    attendee: TastingAttendee,
    lineupItem: TastingLineupItem,
    points: number,
    remark: string,
    tasting: Tasting
  ) {
    this.attendee = attendee;
    this.lineupItem = lineupItem;
    this.points = points;
    this.remark = remark;
    this.tasting = tasting;
  }
}