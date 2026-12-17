import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  Unique
} from "typeorm";

import { Tasting } from "./Tasting.js";
import { Bean } from "./Bean.js";

// TastingLineupItem: tussenentiteit vanwege position.
@Entity()
@Unique(["tasting", "position"])// Voorkomt dat twee beans dezelfde positie hebben binnen een tasting.
@Unique(["tasting", "bean"])// Voorkomt dat dezelfde bean meerdere keren voorkomt binnen een tasting.
export class TastingLineupItem {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Tasting, tasting => tasting.lineupItems,{ nullable: false })
    tasting: Tasting;

  @ManyToOne(() => Bean, { nullable: false })
  bean: Bean;

  @Column("integer")
  position: number;

  constructor(
    tasting: Tasting,
    bean: Bean,
    position: number
  ) {
    this.tasting = tasting;
    this.bean = bean;
    this.position = position;
  }
}