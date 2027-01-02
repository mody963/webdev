import { ref, computed } from 'vue'
import { useAuth } from './useAuth'
import { useAPI } from './useAPI'

interface BagTransfer {
    id: number
    bagId: number
    fromUserId: number
    toUserId: number
    status: 'pending' | 'accepted' | 'declined'
}

interface TransferResponse {
    id: number
    bag: { id: number }
    sender: { id: number }
    recipient: { id: number }
}

const transfers = ref<BagTransfer[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

export function useBagTransfers() {

    const { request } = useAPI()
    const { userId, isAdmin } = useAuth()

    const incomingTransfers = computed(() =>
        transfers.value.filter(
            transfer =>
                transfer.toUserId === userId.value &&
                transfer.status === 'pending'
        )
    )

    const cancellableTransfers = computed(() =>
    transfers.value.filter(
        transfer =>
            transfer.fromUserId === userId.value ||
            isAdmin.value
    )
)

    async function fetchTransfers() {

        loading.value = true
        error.value = null
        transfers.value = []

        try {
            const response = await request<TransferResponse[]>(
                '/api/shelf/transfers'
            )

            transfers.value = response.map(transfer => ({
                id: transfer.id,
                bagId: transfer.bag.id,
                fromUserId: transfer.sender.id,
                toUserId: transfer.recipient.id,
                status: 'pending'
            }))

        } catch (err) {
            error.value = err instanceof Error
                ? err.message
                : 'An unknown error occurred'
        } finally {
            loading.value = false
        }
    }


    async function createTransfer(bagId: number, toUserId: number) {
        if (loading.value) return false

        loading.value = true
        error.value = null

        try {
            await request<TransferResponse>('/api/shelf/transfers', {
                method: 'POST',
                body: JSON.stringify({
                    bagId: bagId,
                    recipientId: toUserId
                })
            })

            await fetchTransfers()

            return true

        } catch (err) {
            error.value = err instanceof Error
                ? err.message
                : 'Could not create transfer request'

            return false

        } finally {
            loading.value = false
        }
    }

    function acceptTransfer(_requestId: number) {
        return false
    }

    function declineTransfer(_requestId: number) {
        return false
    }

    async function deleteTransfer(id: number) {
        if (loading.value) return false

        loading.value = true
        error.value = null

        try {
            await request<{ message: string }>(
                `/api/shelf/transfers/${id}`,
                {
                    method: 'DELETE'
                }
            )

            transfers.value = transfers.value.filter(
                transfer => transfer.id !== id
            )

            return true

        } catch (err) {
            error.value = err instanceof Error
                ? err.message
                : 'Could not delete transfer request'

            return false

        } finally {
            loading.value = false
        }
    }

    return {
        transfers,
        incomingTransfers,
        loading,
        error,
        fetchTransfers,
        createTransfer,
        acceptTransfer,
        declineTransfer,
        cancellableTransfers,
        deleteTransfer,
    }
}