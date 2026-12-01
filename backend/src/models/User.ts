import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
} from "typeorm";
import { CoffeeBag } from "./CoffeeBag.js";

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
  role!: string;

  @OneToMany(() => CoffeeBag, (bag) => bag.owner)
  coffeeBags?: CoffeeBag[];

  constructor(
    name: string = "",
    email: string = "",
    password_hash: string = "",
    role: string = "user"
  ) {
    this.name = name;
    this.email = email;
    this.password_hash = password_hash;
    this.role = role;
  }
}