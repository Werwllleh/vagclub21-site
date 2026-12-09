import {SOCIAL} from "@/constants";

export const productsTypes = [
  {
    title: 'Наклейки',
    url: '/stickers',
    image: 'stickers.webp',
    active: true,
    label: 'Скоро'
  },
  {
    title: 'Ароматизаторы',
    url: '/flavours',
    image: 'aromatizers.webp',
    active: true,
    label: 'Скоро'
  },
  {
    title: 'Одежда',
    url: '',
    image: 'merch.webp',
    active: false,
    label: 'Скоро'
  },
  {
    title: 'Номерные рамки',
    url: '',
    image: 'number-frames.webp',
    active: false,
    label: 'Скоро'
  },
]

export const menuList = [
  {
    label: 'Авто',
    key: 'cars',
    path: '/cars',
  },
  {
    label: 'Атрибутика',
    key: 'products',
    path: '/products',
    children: [
      {
        label: 'Наклейки',
        key: 'stickers',
        path: '/products/stickers',
      },
      {
        label: 'Ароматизаторы',
        key: 'flavours',
        path: '/products/flavours',
      },
    ]
  },
  {
    label: 'Клуб',
    key: 'club',
    path: '',
    children: [
      {
        label: 'Партнеры',
        key: 'partners',
        path: '/partners',
      },
      {
        label: 'О нас',
        key: 'about',
        path: '/about',
      },
      {
        label: 'Блог',
        key: 'blog',
        path: '/blog',
      },
      {
        label: 'Встреча',
        key: 'meet',
        path: '/meet',
      },
      /*{
        label: 'Контакты',
        key: 'contacts',
        path: '/contacts',
      },*/
    ]
  },
  {
    label: 'Полезное',
    key: 'useful',
    path: '',
    children: [
      {
        label: 'Учет расходов',
        key: 'car-expenses',
        path: 'https://auto-notes.ru/?utm_source=vagclub21.ru&utm_medium=menu&utm_campaign=navigation',
        target: "_blank"
      },
    ]
  },
  {
    label: 'Профиль',
    key: 'profile',
    path: '/profile',
    children: [
      {
        label: 'Авто',
        key: 'profile-cars',
        path: '/profile?section=cars',
      },
      {
        label: 'Компании',
        key: 'profile-companies',
        path: '/profile?section=companies',
      },
    ]
  },
];

// Десктопное мега-меню (в стиле референса Oakame)
export const desktopMegaMenuItems = [
  {
    key: 'cars',
    index: '01',
    label: 'Авто',
    subtitle: 'ГАРАЖ УЧАСТНИКОВ',
    path: '/cars',
    image: '/images/menu/cars.webp',
  },
  {
    key: 'products',
    index: '02',
    label: 'Атрибутика',
    subtitle: 'НАКЛЕЙКИ И МЕРЧ',
    path: '/products',
    image: '/images/menu/products.webp',
  },
  {
    key: 'about',
    index: '03',
    label: 'О нас',
    subtitle: 'ИСТОРИЯ СООБЩЕСТВА',
    path: '/about',
    image: '/images/menu/about.webp',
  },
  {
    key: 'blog',
    index: '04',
    label: 'Блог',
    subtitle: 'КЛУБНЫЙ ЖУРНАЛ',
    path: '/blog',
    image: '/images/menu/blog.webp',
  },
  {
    key: 'meet',
    index: '05',
    label: 'Встречи',
    subtitle: 'СХОДКИ И СОБЫТИЯ',
    path: '/meet',
    image: '/images/menu/meet.webp',
  },
  {
    key: 'car-expenses',
    index: '06',
    label: 'Учет расходов',
    subtitle: 'AUTO-NOTES // СЕРВИС',
    path: 'https://auto-notes.ru/?utm_source=vagclub21.ru&utm_medium=menu&utm_campaign=navigation',
    target: '_blank',
    image: '/images/menu/expenses.webp',
  },
];

export const desktopRightMenuItems = [
  {
    key: 'partners',
    label: 'Партнеры',
    path: '/partners',
  },
  {
    key: 'profile',
    label: 'Профиль',
    path: '/profile',
  },
];

export const footerMenuList = [
  {
    groupName: 'Клуб',
    list: [
      {
        label: 'Авто',
        path: '/cars'
      },
      {
        label: 'Атрибутика',
        path: '/products'
      },
      {
        label: 'Партнеры',
        path: '/partners'
      },
      {
        label: 'Встреча',
        path: '/meet'
      },
    ]
  },
  {
    groupName: 'Информация',
    list: [
      {
        label: 'О клубе',
        path: '/about'
      },
      {
        label: 'Политика конфиденциальности',
        path: '/policy'
      },
    ]
  },
  {
    groupName: 'Социальные сети',
    list: [
      {
        icon: 'telegram',
        openOnOtherWindow: true,
        path: SOCIAL.TELEGRAM
      },
      {
        icon: 'instagram',
        openOnOtherWindow: true,
        path: SOCIAL.INSTAGRAM
      },
    ]
  },
]

export const placeholderBlur = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAIAAAACUFjqAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAAYdEVYdFNvZnR3YXJlAFBhaW50Lk5FVCA1LjEuOBtp6qgAAAC2ZVhJZklJKgAIAAAABQAaAQUAAQAAAEoAAAAbAQUAAQAAAFIAAAAoAQMAAQAAAAIAAAAxAQIAEAAAAFoAAABphwQAAQAAAGoAAAAAAAAAYAAAAAEAAABgAAAAAQAAAFBhaW50Lk5FVCA1LjEuOAADAACQBwAEAAAAMDIzMAGgAwABAAAAAQAAAAWgBAABAAAAlAAAAAAAAAACAAEAAgAEAAAAUjk4AAIABwAEAAAAMDEwMAAAAACrgCETU544KAAAABhJREFUKFNjvHHjBgNuwASlcYCRKc3AAAAZHwKc3sNPBgAAAABJRU5ErkJggg==";
