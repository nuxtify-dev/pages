export default defineAppConfig({
  nuxtify: {
    brand: {
      name: 'Footer Custom Brand',
    },
    navigation: {
      altPrimary: [
        {
          title: 'Product',
          links: [
            { text: 'Primary Footer Link', to: '/product' },
          ],
        },
      ],
      altSecondary: [
        { text: 'Secondary Footer Link', to: '/privacy' },
      ],
    },
  },
})
