import type { User } from "./User"

export interface CoffeeBag {
    id: number
    beanId: number
    owner: User
    bean: string
    roaster: string
    grams: number
    dayOfArrival: string
    bagFreshness: string
    finished: boolean
}

export interface CreateCoffeeBagDto {
    beanId: number
    grams: number
    dayOfArrival: string
}