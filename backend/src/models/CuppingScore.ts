import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { Tasting } from "./Tasting.js";

@Entity()
export class CuppingScore {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column("text")
  memberName: string;

  @Column("text")
  beanName: string;

  @Column("real")
  points: number;

  @Column("text")
  remark: string;

  @ManyToOne(() => Tasting, (tasting) => tasting.scores, {
    nullable: false,
    onDelete: "CASCADE",
  })
  tasting!: Tasting;

  constructor(
    memberName: string,
    beanName: string,
    points: number,
    remark: string,
    tasting: Tasting
  ) {
    this.memberName = memberName;
    this.beanName = beanName;
    this.points = points;
    this.remark = remark;
    this.tasting = tasting;
  }
}