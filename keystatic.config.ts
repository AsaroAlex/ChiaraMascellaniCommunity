import { config, collection, singleton, fields } from '@keystatic/core';

// Data layer git-based. In sviluppo i contenuti sono letti/scritti dal filesystem
// locale; in produzione passare a { kind: 'github', repo: 'owner/repo' }.
export default config({
  storage: { kind: 'local' },
  ui: {
    brand: { name: 'Chiara Mascellani Tango' },
  },
  collections: {
    posts: collection({
      label: 'Articoli',
      slugField: 'title',
      path: 'content/posts/*',
      format: { contentField: 'content' },
      entryLayout: 'content',
      schema: {
        title: fields.slug({ name: { label: 'Titolo' } }),
        publishDate: fields.date({ label: 'Data di pubblicazione' }),
        status: fields.select({
          label: 'Stato',
          options: [
            { label: 'Bozza', value: 'draft' },
            { label: 'Pubblicato', value: 'published' },
          ],
          defaultValue: 'draft',
        }),
        category: fields.relationship({ label: 'Categoria', collection: 'categories' }),
        coverImage: fields.image({
          label: 'Immagine di copertina',
          directory: 'public/images/posts',
          publicPath: '/images/posts/',
        }),
        coverAlt: fields.text({
          label: 'Testo alternativo copertina (obbligatorio)',
          validation: { length: { min: 1 } },
        }),
        excerpt: fields.text({
          label: 'Estratto',
          multiline: true,
          validation: { length: { max: 160 } },
        }),
        content: fields.mdx({ label: 'Contenuto' }),
        seo: fields.object(
          {
            metaTitle: fields.text({ label: 'Meta title' }),
            metaDescription: fields.text({ label: 'Meta description', multiline: true }),
            ogImage: fields.image({
              label: 'OG image',
              directory: 'public/images/og',
              publicPath: '/images/og/',
            }),
          },
          { label: 'SEO' },
        ),
        telegram: fields.object(
          {
            autoPublish: fields.checkbox({
              label: 'Pubblica automaticamente su Telegram',
              defaultValue: false,
            }),
            customMessage: fields.text({
              label: 'Messaggio personalizzato (opzionale)',
              multiline: true,
            }),
          },
          { label: 'Telegram' },
        ),
      },
    }),
    categories: collection({
      label: 'Categorie',
      slugField: 'name',
      path: 'content/categories/*',
      format: { data: 'json' },
      schema: {
        name: fields.slug({ name: { label: 'Nome' } }),
        description: fields.text({ label: 'Descrizione', multiline: true }),
      },
    }),
  },
  singletons: {
    home: singleton({
      label: 'Home',
      path: 'content/pages/home',
      format: { data: 'json' },
      schema: {
        heading: fields.text({ label: 'Titolo hero' }),
        manifesto: fields.text({ label: 'Frase manifesto', multiline: true }),
      },
    }),
    manifesto: singleton({
      label: 'Manifesto',
      path: 'content/pages/manifesto',
      format: { contentField: 'body' },
      schema: { body: fields.mdx({ label: 'Testo' }) },
    }),
    chiSono: singleton({
      label: 'Chi sono',
      path: 'content/pages/chi-sono',
      format: { contentField: 'body' },
      schema: { body: fields.mdx({ label: 'Testo' }) },
    }),
    corso: singleton({
      label: 'Corso universitario',
      path: 'content/pages/corso',
      format: { data: 'json' },
      schema: {
        title: fields.text({ label: 'Titolo' }),
        audience: fields.text({ label: 'A chi è rivolto', multiline: true }),
        whenWhere: fields.text({ label: 'Dove / Quando', multiline: true }),
        mode: fields.text({ label: 'Modalità', multiline: true }),
      },
    }),
    eventi: singleton({
      label: 'Storytelling eventi',
      path: 'content/pages/eventi',
      format: { contentField: 'body' },
      schema: { body: fields.mdx({ label: 'Testo' }) },
    }),
    contatti: singleton({
      label: 'Contatti',
      path: 'content/pages/contatti',
      format: { data: 'json' },
      schema: { intro: fields.text({ label: 'Intro', multiline: true }) },
    }),
  },
});
