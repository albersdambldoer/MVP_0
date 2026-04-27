import type { VideoWithRelations } from "@/types";

const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;

export const mockFeatured: VideoWithRelations = {
  id: "featured-1",
  creator_id: "demo",
  category_id: "cat-rain",
  title: "Rain on a quiet window",
  description: "Slow rainfall against glass, distant city hum.",
  city: "Oslo",
  country: "Norway",
  status: "approved",
  raw_url: null,
  hls_url: null,
  thumbnail_url: unsplash("1515694346937-94d83e026a0c"),
  duration_seconds: 3600,
  rejection_reason: null,
  view_count: 12800,
  category: { id: "cat-rain", name: "Rain", slug: "rain" },
};

export const mockRows: {
  title: string;
  slug: string;
  description: string;
  videos: VideoWithRelations[];
}[] = [
    {
      title: "Rain & weather",
      slug: "rain",
      description:
        "Rainfall from rooftops, windows, and open roads. Slow, steady, and unhurried.",
      videos: [
        {
          ...mockFeatured,
          id: "v1",
          title: "Soft storm over the fjord",
          thumbnail_url: unsplash("1504384308090-c54be3855466"),
          category: { id: "c1", name: "Rain", slug: "rain" },
        },
        {
          ...mockFeatured,
          id: "v2",
          title: "Mist on coastal pines",
          thumbnail_url: unsplash("1433086966358-54859d0ed716"),
          city: "Bergen",
          category: { id: "c1", name: "Rain", slug: "rain" },
        },
        {
          ...mockFeatured,
          id: "v3",
          title: "Night rain, warm lamp",
          thumbnail_url: unsplash("1518837619200-301a1fdbb0e7"),
          category: { id: "c1", name: "Rain", slug: "rain" },
        },
        {
          ...mockFeatured,
          id: "v4",
          title: "City drizzle, slow traffic",
          thumbnail_url: unsplash("1444723121867-7a391cac9cf2"),
          city: "Copenhagen",
          category: { id: "c1", name: "Rain", slug: "rain" },
        },
      ],
    },
    {
      title: "Fireplace & warmth",
      slug: "fire",
      description: "Hearth, embers, and the quiet company of a warm flame.",
      videos: [
        {
          ...mockFeatured,
          id: "v5",
          title: "Crackling birch logs",
          thumbnail_url: unsplash("1544966503-7cc5ac882d1f"),
          category: { id: "c2", name: "Fireplace", slug: "fireplace" },
        },
        {
          ...mockFeatured,
          id: "v6",
          title: "Ember glow, late evening",
          thumbnail_url: unsplash("1519681393784-d120267933ba"),
          category: { id: "c2", name: "Fireplace", slug: "fireplace" },
        },
        {
          ...mockFeatured,
          id: "v7",
          title: "Wood stove, kettle steam",
          thumbnail_url: unsplash("1506905925346-21bda4d32df4"),
          category: { id: "c2", name: "Fireplace", slug: "fireplace" },
        },
        {
          ...mockFeatured,
          id: "v8",
          title: "Cabin hearth, snow outside",
          thumbnail_url: unsplash("1518780661377-589f9522e4cd"),
          category: { id: "c2", name: "Fireplace", slug: "fireplace" },
        },
      ],
    },
    {
      title: "City walks",
      slug: "walks",
      description: "A calm pace through streets, trams, and slow golden hours.",
      videos: [
        {
          ...mockFeatured,
          id: "v9",
          title: "Golden hour, quiet avenue",
          thumbnail_url: unsplash("1480714378408-67cf0d13bc1b"),
          city: "Paris",
          category: { id: "c3", name: "Walks", slug: "walks" },
        },
        {
          ...mockFeatured,
          id: "v10",
          title: "Tram lines in the snow",
          thumbnail_url: unsplash("1514565131-fce0801e5785"),
          city: "Helsinki",
          category: { id: "c3", name: "Walks", slug: "walks" },
        },
        {
          ...mockFeatured,
          id: "v11",
          title: "Harbor lights, slow stroll",
          thumbnail_url: unsplash("1506976785307-8732e854ad03"),
          category: { id: "c3", name: "Walks", slug: "walks" },
        },
        {
          ...mockFeatured,
          id: "v12",
          title: "Bookshop block, drizzle",
          thumbnail_url: unsplash("1521587760470-f62be3c9b8d7"),
          category: { id: "c3", name: "Walks", slug: "walks" },
        },
      ],
    },
  ];
