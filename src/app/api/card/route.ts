import { NextRequest, NextResponse } from 'next/server';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

// Cache fonts in-memory for serverless hot-starts
let boldFont: ArrayBuffer | null = null;
let regularFont: ArrayBuffer | null = null;

async function loadFonts() {
  if (!boldFont) {
    const res = await fetch(
      'https://fastly.jsdelivr.net/npm/@canvas-fonts/inter/fonts/Inter-Bold.ttf'
    );
    if (!res.ok) throw new Error('Failed to load bold font');
    boldFont = await res.arrayBuffer();
  }
  if (!regularFont) {
    const res = await fetch(
      'https://fastly.jsdelivr.net/npm/@canvas-fonts/inter/fonts/Inter-Regular.ttf'
    );
    if (!res.ok) throw new Error('Failed to load regular font');
    regularFont = await res.arrayBuffer();
  }
  return { boldFont, regularFont };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  // Extract query parameters
  const name = searchParams.get('name') || 'Music Listener';
  const archetype = searchParams.get('archetype') || 'The Explorer';
  const emoji = searchParams.get('emoji') || '🧭';
  const alterEgo = searchParams.get('alterEgo') || 'The Precision Listener';
  const alterEgoEmoji = searchParams.get('alterEgoEmoji') || '🎯';
  const contradiction = searchParams.get('contradiction') || 'Craves variety but loops favorites.';
  const valence = parseInt(searchParams.get('valence') || '50', 10);
  const energy = parseInt(searchParams.get('energy') || '50', 10);
  const danceability = parseInt(searchParams.get('danceability') || '50', 10);
  const genresStr = searchParams.get('genres') || 'Alternative,Pop,Electronic';
  const avatarUrl = searchParams.get('avatar') || '';

  const genres = genresStr.split(',').slice(0, 3);

  try {
    const { boldFont: bold, regularFont: reg } = await loadFonts();

    // Fetch avatar and convert to base64 if it exists, to avoid Satori fetch timeout
    let avatarBase64 = '';
    if (avatarUrl) {
      try {
        const avatarRes = await fetch(avatarUrl);
        if (avatarRes.ok) {
          const buffer = await avatarRes.arrayBuffer();
          const contentType = avatarRes.headers.get('content-type') || 'image/jpeg';
          avatarBase64 = `data:${contentType};base64,${Buffer.from(buffer).toString('base64')}`;
        }
      } catch (e) {
        console.error('Failed to fetch avatar for card:', e);
      }
    }

    // Render HTML to SVG with Satori
    const svg = await satori(
      {
        type: 'div',
        props: {
          style: {
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            backgroundColor: '#070714',
            backgroundImage: 'linear-gradient(to bottom right, #070714, #120e2e, #070714)',
            padding: '60px',
            color: '#ffffff',
            fontFamily: 'Inter',
          },
          children: [
            // Top Bar
            {
              type: 'div',
              props: {
                style: {
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  width: '100%',
                },
                children: [
                  {
                    type: 'div',
                    props: {
                      style: {
                        fontSize: '32px',
                        fontWeight: 'bold',
                        color: '#1DB954',
                        display: 'flex',
                        alignItems: 'center',
                      },
                      children: 'MusicDNA 🧬',
                    },
                  },
                  {
                    type: 'div',
                    props: {
                      style: {
                        display: 'flex',
                        alignItems: 'center',
                      },
                      children: [
                        avatarBase64
                          ? {
                              type: 'img',
                              props: {
                                src: avatarBase64,
                                style: {
                                  width: '50px',
                                  height: '50px',
                                  borderRadius: '25px',
                                  marginRight: '15px',
                                },
                              },
                            }
                          : {
                              type: 'div',
                              props: {
                                style: {
                                  width: '50px',
                                  height: '50px',
                                  borderRadius: '25px',
                                  backgroundColor: '#1DB954',
                                  marginRight: '15px',
                                  display: 'flex',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  fontSize: '20px',
                                  fontWeight: 'bold',
                                },
                                children: name.substring(0, 1).toUpperCase(),
                              },
                            },
                        {
                          type: 'span',
                          props: {
                            style: {
                              fontSize: '20px',
                              fontWeight: 'normal',
                              color: '#e5e7eb',
                            },
                            children: name,
                          },
                        },
                      ],
                    },
                  },
                ],
              },
            },

            // Main Content Area (Glassmorphic panel)
            {
              type: 'div',
              props: {
                style: {
                  display: 'flex',
                  flexDirection: 'column',
                  backgroundColor: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '24px',
                  padding: '40px',
                  margin: '40px 0',
                  boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
                },
                children: [
                  {
                    type: 'div',
                    props: {
                      style: {
                        fontSize: '16px',
                        fontWeight: 'bold',
                        color: '#9ca3af',
                        letterSpacing: '2px',
                        marginBottom: '10px',
                      },
                      children: 'MY LISTENING ARCHETYPE',
                    },
                  },
                  {
                    type: 'div',
                    props: {
                      style: {
                        fontSize: '64px',
                        fontWeight: 'bold',
                        color: '#1DB954',
                        display: 'flex',
                        alignItems: 'center',
                        marginBottom: '20px',
                      },
                      children: `${emoji} ${archetype}`,
                    },
                  },

                  // Stats Row
                  {
                    type: 'div',
                    props: {
                      style: {
                        display: 'flex',
                        justifyContent: 'space-between',
                        width: '100%',
                        marginTop: '10px',
                      },
                      children: [
                        // Left: Mood Progress Bars
                        {
                          type: 'div',
                          props: {
                            style: {
                              display: 'flex',
                              flexDirection: 'column',
                              width: '48%',
                            },
                            children: [
                              {
                                type: 'div',
                                props: {
                                  style: { fontSize: '14px', fontWeight: 'bold', color: '#9ca3af', marginBottom: '15px' },
                                  children: 'MOOD SPECTRUM',
                                },
                              },
                              // Progress item: Valence
                              {
                                type: 'div',
                                props: {
                                  style: { display: 'flex', flexDirection: 'column', marginBottom: '12px' },
                                  children: [
                                    {
                                      type: 'div',
                                      props: {
                                        style: { display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '4px' },
                                        children: [
                                          { type: 'span', children: 'Valence (Happiness)' },
                                          { type: 'span', children: `${valence}%` },
                                        ],
                                      },
                                    },
                                    {
                                      type: 'div',
                                      props: {
                                        style: { width: '100%', height: '8px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' },
                                        children: [
                                          {
                                            type: 'div',
                                            props: {
                                              style: { width: `${valence}%`, height: '100%', backgroundColor: '#ff006e', borderRadius: '4px' },
                                            },
                                          },
                                        ],
                                      },
                                    },
                                  ],
                                },
                              },
                              // Progress item: Energy
                              {
                                type: 'div',
                                props: {
                                  style: { display: 'flex', flexDirection: 'column', marginBottom: '12px' },
                                  children: [
                                    {
                                      type: 'div',
                                      props: {
                                        style: { display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '4px' },
                                        children: [
                                          { type: 'span', children: 'Energy' },
                                          { type: 'span', children: `${energy}%` },
                                        ],
                                      },
                                    },
                                    {
                                      type: 'div',
                                      props: {
                                        style: { width: '100%', height: '8px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' },
                                        children: [
                                          {
                                            type: 'div',
                                            props: {
                                              style: { width: `${energy}%`, height: '100%', backgroundColor: '#ffbe0b', borderRadius: '4px' },
                                            },
                                          },
                                        ],
                                      },
                                    },
                                  ],
                                },
                              },
                              // Progress item: Danceability
                              {
                                type: 'div',
                                props: {
                                  style: { display: 'flex', flexDirection: 'column' },
                                  children: [
                                    {
                                      type: 'div',
                                      props: {
                                        style: { display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '4px' },
                                        children: [
                                          { type: 'span', children: 'Danceability' },
                                          { type: 'span', children: `${danceability}%` },
                                        ],
                                      },
                                    },
                                    {
                                      type: 'div',
                                      props: {
                                        style: { width: '100%', height: '8px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' },
                                        children: [
                                          {
                                            type: 'div',
                                            props: {
                                              style: { width: `${danceability}%`, height: '100%', backgroundColor: '#00d9ff', borderRadius: '4px' },
                                            },
                                          },
                                        ],
                                      },
                                    },
                                  ],
                                },
                              },
                            ],
                          },
                        },

                        // Right: Genre DNA
                        {
                          type: 'div',
                          props: {
                            style: {
                              display: 'flex',
                              flexDirection: 'column',
                              width: '48%',
                            },
                            children: [
                              {
                                type: 'div',
                                props: {
                                  style: { fontSize: '14px', fontWeight: 'bold', color: '#9ca3af', marginBottom: '15px' },
                                  children: 'GENRE DNA',
                                },
                              },
                              {
                                type: 'div',
                                props: {
                                  style: { display: 'flex', flexDirection: 'column' },
                                  children: genres.map((g, idx) => {
                                    const colors = ['#00d9ff', '#ff006e', '#ffbe0b'];
                                    return {
                                      type: 'div',
                                      props: {
                                        key: idx,
                                        style: {
                                          display: 'flex',
                                          alignItems: 'center',
                                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                          border: '1px solid rgba(255, 255, 255, 0.1)',
                                          borderLeft: `5px solid ${colors[idx % colors.length]}`,
                                          borderRadius: '8px',
                                          padding: '10px 15px',
                                          marginBottom: '10px',
                                          fontSize: '16px',
                                          fontWeight: 'bold',
                                        },
                                        children: g,
                                      },
                                    };
                                  }),
                                },
                              },
                            ],
                          },
                        },
                      ],
                    },
                  },
                ],
              },
            },

            // Music Alter Ego (Introspective Panel)
            {
              type: 'div',
              props: {
                style: {
                  display: 'flex',
                  flexDirection: 'column',
                  backgroundColor: 'rgba(29, 185, 84, 0.06)',
                  border: '1px solid rgba(29, 185, 84, 0.2)',
                  borderRadius: '16px',
                  padding: '25px',
                  marginBottom: '20px',
                },
                children: [
                  {
                    type: 'div',
                    props: {
                      style: {
                        fontSize: '14px',
                        fontWeight: 'bold',
                        color: '#1DB954',
                        letterSpacing: '1px',
                        marginBottom: '5px',
                      },
                      children: 'MUSIC ALTER EGO',
                    },
                  },
                  {
                    type: 'div',
                    props: {
                      style: {
                        fontSize: '28px',
                        fontWeight: 'bold',
                        marginBottom: '8px',
                        display: 'flex',
                        alignItems: 'center',
                      },
                      children: `${alterEgoEmoji} ${alterEgo}`,
                    },
                  },
                  {
                    type: 'div',
                    props: {
                      style: {
                        fontSize: '16px',
                        color: '#d1d5db',
                      },
                      children: contradiction,
                    },
                  },
                ],
              },
            },

            // Footer CTA
            {
              type: 'div',
              props: {
                style: {
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  width: '100%',
                  borderTop: '1px solid rgba(255,255,255,0.05)',
                  paddingTop: '25px',
                },
                children: [
                  {
                    type: 'span',
                    props: {
                      style: {
                        fontSize: '14px',
                        color: '#6b7280',
                      },
                      children: 'Scan to analyze your vibe',
                    },
                  },
                  {
                    type: 'span',
                    props: {
                      style: {
                        fontSize: '18px',
                        fontWeight: 'bold',
                        color: '#9ca3af',
                      },
                      children: 'musicdna.app',
                    },
                  },
                ],
              },
            },
          ],
        },
      } as any,
      {
        width: 1080,
        height: 1080,
        fonts: [
          {
            name: 'Inter',
            data: bold,
            weight: 700,
            style: 'normal',
          },
          {
            name: 'Inter',
            data: reg,
            weight: 400,
            style: 'normal',
          },
        ],
      }
    );

    // Convert SVG to PNG using resvg-js
    const resvg = new Resvg(svg, {
      background: 'rgba(0,0,0,0)',
      fitTo: {
        mode: 'width',
        value: 1080,
      },
    });

    const pngData = resvg.render();
    const pngBuffer = pngData.asPng();

    return new NextResponse(new Uint8Array(pngBuffer), {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=86400, must-revalidate',
      },
    });
  } catch (err) {
    console.error('Failed to generate image card:', err);
    return NextResponse.json({ error: 'Image generation failed' }, { status: 500 });
  }
}
