import { NextRequest, NextResponse } from 'next/server'

const NEWS_API_KEY = process.env.NEWS_API_KEY
const NEWS_API_BASE = 'https://newsapi.org/v2'

export async function GET(request: NextRequest) {
  if (!NEWS_API_KEY) {
    return NextResponse.json({ error: 'API key not configured' }, { status: 500 })
  }

  const searchParams = request.nextUrl.searchParams
  const action = searchParams.get('action')
  const category = searchParams.get('category')
  const query = searchParams.get('q')
  const sortBy = searchParams.get('sortBy') || 'relevance'
  const page = searchParams.get('page') || '1'
  const pageSize = searchParams.get('pageSize') || '20'

  try {
    let url = `${NEWS_API_BASE}/${action}?apiKey=${NEWS_API_KEY}&pageSize=${pageSize}&page=${page}`

    if (action === 'top-headlines' && category) {
      url += `&category=${category}`
    } else if (action === 'everything' && query) {
      url += `&q=${encodeURIComponent(query)}&sortBy=${sortBy}`
    }

    const response = await fetch(url)

    if (!response.ok) {
      console.error('[v0] NewsAPI error:', response.status, response.statusText)
      return NextResponse.json({ error: 'Failed to fetch news' }, { status: response.status })
    }

    const data = await response.json()

    if (data.status === 'error') {
      console.error('[v0] NewsAPI error:', data.message)
      return NextResponse.json({ error: data.message }, { status: 400 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('[v0] Error fetching articles:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
