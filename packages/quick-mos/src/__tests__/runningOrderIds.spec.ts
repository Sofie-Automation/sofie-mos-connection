import { expect, test, vi } from 'vitest'
import { deleteStaleRunningOrders } from '../runningOrderIds.js'

test('reports the missing running order by ID only once', () => {
	const runningOrderIds = { removed: '100', retained: '200' }
	const onDeletedRunningOrder = vi.fn()

	deleteStaleRunningOrders(runningOrderIds, '200', onDeletedRunningOrder)
	expect(onDeletedRunningOrder).toHaveBeenCalledExactlyOnceWith('removed')
	expect(runningOrderIds).toEqual({ retained: '200' })

	runningOrderIds.retained = '300'
	deleteStaleRunningOrders(runningOrderIds, '300', onDeletedRunningOrder)
	expect(onDeletedRunningOrder).toHaveBeenCalledTimes(1)
})
