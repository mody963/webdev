import type { User } from "./User"

export interface CoffeeBag {
  id: number
  owner: User
  bean: string
  roaster: string
  grams: number
  dayOfArival?: string
  bagFreshness: string
  finished: boolean
}