import { getTitle } from './App';

describe('getTitle', () => {
  afterEach(() => {
    document.head.innerHTML = '';
    document.title = '';
  });

  it('scrapes title, url, and OpenGraph meta tags from the page', () => {
    document.title = 'Example Page';

    const addMeta = (property: string, content: string) => {
      const meta = document.createElement('meta');
      meta.setAttribute('property', property);
      meta.setAttribute('content', content);
      document.head.appendChild(meta);
    };
    addMeta('og:description', 'An example description');
    addMeta('og:image', 'https://example.com/image.png');
    addMeta('article:tag', 'tech');
    addMeta('article:tag', 'news');

    const result = getTitle();

    expect(result.title).toBe('Example Page');
    expect(result.url).toBe(document.location.href);
    expect(result.description).toBe('An example description');
    expect(result.image).toBe('https://example.com/image.png');
    expect(result.tag).toBe('tech\nnews');
  });

  it.each([
    ['../cover.png', 'https://example.com/posts/cover.png'],
    ['/cover.png', 'https://example.com/cover.png'],
    ['//cdn.example.com/cover.png', 'https://cdn.example.com/cover.png'],
  ])('resolves og:image %s against the document base URL', (content, expected) => {
    document.head.innerHTML = `<base href="https://example.com/posts/123/"><meta property="og:image" content="${content}">`;

    expect(getTitle().image).toBe(expected);
  });

  it.each(['  ', 'http://['])('ignores an unusable og:image (%s) without losing the title', (content) => {
    document.head.innerHTML = `<title>Example Page</title><meta property="og:image" content="${content}">`;

    expect(getTitle()).toMatchObject({ title: 'Example Page', image: '' });
  });

  it('falls back to empty strings when no meta tags are present', () => {
    document.title = 'No Meta Page';

    const result = getTitle();

    expect(result.title).toBe('No Meta Page');
    expect(result.description).toBe('');
    expect(result.image).toBe('');
    expect(result.tag).toBe('');
  });
});
