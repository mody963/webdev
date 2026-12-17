export interface Participant {
  name: string
  grams: number
}
 
export interface GroupOrder {
  id: number
  bean: string
  minimumGrams: number
  closingDate: string
  starter: string
  participants: Participant[]
  status: 'open' | 'closed'
}

export interface GroupOrderBean {
  id: number
  name: string
  roaster: string
  origin: string
  roastLevel: string
  freshnessWindow: number
}

export interface GroupOrderUser {
  id: number
  name: string
}

export interface GroupOrderShare {
  id: number
  grams: number
  member: GroupOrderUser
}

export interface GroupOrderResponse {
  id: number
  bean: GroupOrderBean
  starter: GroupOrderUser
  minimumGrams: number
  closingDate: string
  shares: GroupOrderShare[]
  status: 'open' | 'placed' | 'failed' | 'cancelled'
}

export interface CreateGroupOrder {
  beanId: number
  minimumGrams: number
  closingDate: string
}