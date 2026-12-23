export const ALL_POSTS_QUERY = `
  *[_type == "post" && defined(slug.current)] | order(publishedAt desc) {
    _id,
    title,
    "slug": slug.current,
    excerpt,
    publishedAt,
    readTimeMinutes,
    featured,
    editorsPick,
    pullQuote,
    seoTitle,
    seoDescription,
    mainImage,
    "category": category->{
      title,
      "slug": slug.current,
      description,
      order
    },
    "author": author->{
      name,
      role,
      location,
      avatar,
      bio
    }
  }
`;

export const POST_BY_SLUG_QUERY = `
  *[_type == "post" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    excerpt,
    publishedAt,
    readTimeMinutes,
    featured,
    editorsPick,
    pullQuote,
    seoTitle,
    seoDescription,
    mainImage,
    body,
    "category": category->{
      title,
      "slug": slug.current,
      description,
      order
    },
    "author": author->{
      name,
      role,
      location,
      avatar,
      bio
    }
  }
`;

export const ALL_CATEGORIES_QUERY = `
  *[_type == "category" && defined(slug.current)] | order(order asc, title asc) {
    title,
    "slug": slug.current,
    description,
    order
  }
`;

export const ALL_POST_SLUGS_QUERY = `
  *[_type == "post" && defined(slug.current)][].slug.current
`;
