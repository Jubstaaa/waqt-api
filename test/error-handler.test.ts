import { Hono } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { describe, expect, it, vi } from 'vitest'

import { handleError } from '../src/http/error-handler'

function appThrowing(error: Error) {
    const app = new Hono()

    app.onError(handleError)
    app.get('/boom', () => {
        throw error
    })

    return app
}

describe('error handler', () => {
    it('answers unexpected errors with a JSON 500 and logs the cause', async () => {
        const log = vi.spyOn(console, 'error').mockImplementation(() => {})
        const res = await appThrowing(new Error('D1_ERROR')).request('/boom')

        expect(res.status).toBe(500)
        expect(res.headers.get('content-type')).toContain('application/json')
        expect(await res.json()).toEqual({ message: 'Internal server error' })
        expect(log).toHaveBeenCalledOnce()
        log.mockRestore()
    })

    it('keeps the response of an HTTPException', async () => {
        const res = await appThrowing(
            new HTTPException(418, { message: 'teapot' })
        ).request('/boom')

        expect(res.status).toBe(418)
    })
})
