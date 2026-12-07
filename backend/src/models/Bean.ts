import { Entity, PrimaryGeneratedColumn, Column, Unique } from "typeorm";

@Entity()
@Unique(["name", "roaster"]) //Two beans are the same bean only when the roaster and the name are both the same.
export class Bean {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column("text")
  name: string;

  @Column("text")
  roaster: string;

  @Column("text")
  origin: string;

  @Column("text")
  roastLevel: string;

  @Column("integer")
  freshnessWindow: number; // weken

  constructor(
    name: string,
    roaster: string,
    origin: string,
    roastLevel: string,
    freshnessWindow: number
  ) {
    this.name = name;
    this.roaster = roaster;
    this.origin = origin;
    this.roastLevel = roastLevel;
    this.freshnessWindow = freshnessWindow;
  }
}