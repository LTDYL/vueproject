import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'Gallery',
      component: () => import('../views/GalleryView.vue')
    },
    {
      path: '/item/:id',
      name: 'ItemDetail',
      component: () => import('../views/ItemDetailView.vue'),
      props: true
    }
  ]
})

export default router