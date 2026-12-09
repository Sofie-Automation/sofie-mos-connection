export function deleteStaleRunningOrders(
	runningOrderIds: Record<string, string>,
	timestamp: string,
	onDeletedRunningOrder: (id: string) => void
): void {
	for (const [id, seenAt] of Object.entries<string>(runningOrderIds)) {
		if (seenAt !== timestamp) {
			onDeletedRunningOrder(id)
			delete runningOrderIds[id]
		}
	}
}
