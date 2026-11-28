export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function api(url, options = {}) {
  const headers = new Headers(options.headers)
  let body = options.body

  if (body && typeof body !== 'string') {
    headers.set('Content-Type', 'application/json')
    body = JSON.stringify(body)
  }

  const response = await fetch(url, {
    ...options,
    body,
    headers,
    credentials: 'same-origin',
  })

  let data
  try {
    data = await response.json()
  } catch {
    throw new ApiError('The server returned an invalid response.', response.status)
  }

  if (!response.ok) {
    throw new ApiError(data.error || 'Something went wrong. Please try again.', response.status)
  }

  return data
}
