import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
} from "typeorm";
import { CoffeeBag } from "./CoffeeBag.js";
import { TastingAttendee } from "./TastingAttendee.js";

export enum UserRole {
  USER = "user",
  ADMIN = "admin",
}

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column("text")
  name!: string;

  @Column("text", { unique: true })
  email!: string;

  @Column("text")
  password_hash!: string;

  @Column("text")
  role!: UserRole;

  @OneToMany(() => CoffeeBag, (bag) => bag.owner)
  coffeeBags?: CoffeeBag[];

  @OneToMany(() => TastingAttendee, (attendee) => attendee.user)
  tastingAttendances?: TastingAttendee[];

  constructor(
    name: string = "",
    email: string = "",
    password_hash: string = "",
    role: UserRole = UserRole.USER
  ) {
    this.name = name;
    this.email = email;
    this.password_hash = password_hash;
    this.role = role;
  }
}