import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const width = Math.min(Math.max(parseInt(searchParams.get('width') || '400', 10) || 400, 50), 2000);
  const height = Math.min(Math.max(parseInt(searchParams.get('height') || '300', 10) || 300, 50), 2000);
  const text = (searchParams.get('text') || 'Placeholder')
    .replace(/[<>&"']/g, '')  // Strip HTML/script injection
    .slice(0, 200);            // Limit length
  
  // Create a simple SVG placeholder
  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#f3f4f6"/>
      <text x="50%" y="50%" text-anchor="middle" dy=".3em" 
            font-family="'Plus Jakarta Sans', sans-serif" font-size="16" fill="#6b7280">
        ${decodeURIComponent(text)}
      </text>
    </svg>
  `;

  return new NextResponse(svg, {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}
