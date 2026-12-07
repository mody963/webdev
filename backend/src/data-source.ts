import "reflect-metadata";
import { DataSource } from "typeorm";
import { Tasting } from "./models/Tasting.js";
import { GroupOrder } from "./models/GroupOrder.js";
import { GroupOrderShare } from "./models/GroupOrderShare.js";
import { CuppingScore } from "./models/CuppingScore.js";
import { GrinderScale } from "./models/GrinderScale.js"; 

import { User } from "./models/User.js";
import { TastingAttendee } from "./models/TastingAttendee.js";
import { CoffeeBag } from "./models/CoffeeBag.js";
import { TransferRequest } from "./models/TransferRequest.js";

export const AppDataSource = new DataSource({
  type: "better-sqlite3",
  database: "database.sqlite",
  synchronize: true, // Automatically creates/updates tables during development
  entities: [Tasting, TastingAttendee, CuppingScore, GroupOrder, GroupOrderShare, User, CoffeeBag, TransferRequest, GrinderScale],
});
