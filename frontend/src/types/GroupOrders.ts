export interface Participant {
  memberId?: number
  name: string
  grams: number
}
 
export interface GroupOrder {
  id: number
  beanId?: number
  bean: string
  minimumGrams: number
  closingDate: string
  starterId?: number
  starter: string
  participants: Participant[]
  status: 'open' | 'closed' | 'placed' | 'failed' | 'cancelled'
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

export interface AddOrUpdateShare {
  grams: number
}