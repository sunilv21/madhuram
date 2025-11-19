
import { GalleryImage, TouristAttraction } from './types';

export const galleryImages: GalleryImage[] = [
  {
    id: '1',
    title: 'Hotel Lobby',
    imageUrl: '', // This will be populated from placeholder-images.json
    imageHint: 'hotel lobby',
  },
  {
    id: '2',
    title: 'Infinity Pool',
    imageUrl: '',
    imageHint: 'infinity pool',
  },
  {
    id: '3',
    title: 'Fine Dining',
    imageUrl: '',
    imageHint: 'fine dining',
  },
  {
    id: '4',
    title: 'Wedding Setup',
    imageUrl: '',
    imageHint: 'wedding reception',
  },
  {
    id: '5',
    title: 'Conference Event',
    imageUrl: '',
    imageHint: 'conference event',
  },
  {
    id: '6',
    title: 'Fitness Center',
    imageUrl: '',
    imageHint: 'hotel gym',
  },
];


export const touristAttractions: TouristAttraction[] = [
    // Nature and wildlife
    {
      id: 'attraction-madhav-park',
      name: 'Madhav National Park',
      description: 'A sprawling expanse of natural beauty, Madhav National Park was once the hunting ground of Mughal emperors and Maratha royalty. Today, it serves as a serene sanctuary for a diverse range of wildlife, including nilgai, chinkara, and sloth bear. Its varied terrain of wooded hills and flat grasslands makes it a perfect destination for jeep safaris and nature enthusiasts.',
      imageId: 'attraction-madhav-park-img',
      category: 'Nature and wildlife',
      distance: 'Approx. 5 km',
      directionsUrl: 'https://www.google.com/maps/dir/Hotel+Madhuram,Shivpuri/Madhav+National+Park+Shivpuri'
    },
    {
      id: 'attraction-sakhya-lake',
      name: 'Sakhya Sagar Lake',
      description: 'Nestled on the edge of Madhav National Park, Sakhya Sagar Lake is a vital biodiversity hotspot. The tranquil waters are frequented by a variety of migratory birds and marsh crocodiles. The lakeside boat club offers a perfect opportunity for a peaceful boat ride, allowing you to immerse yourself in the stunning natural surroundings.',
      imageId: 'attraction-sakhya-lake-img',
      category: 'Nature and wildlife',
      distance: 'Approx. 6 km',
      directionsUrl: 'https://www.google.com/maps/dir/Hotel+Madhuram,Shivpuri/Sakhya+Sagar+Lake,Shivpuri'
    },
    {
      id: 'attraction-karera-sanctuary',
      name: 'Karera Bird Sanctuary',
      description: 'A paradise for ornithologists and bird watchers, the Karera Bird Sanctuary is dedicated to the conservation of avian species. It provides a protected habitat for numerous resident and migratory birds, including the famous Great Indian Bustard. A visit here offers a unique chance to witness these magnificent creatures in their natural environment.',
      imageId: 'attraction-karera-sanctuary-img',
      category: 'Nature and wildlife',
      distance: 'Approx. 55 km',
      directionsUrl: 'https://www.google.com/maps/dir/Hotel+Madhuram,Shivpuri/Karera+Bird+Sanctuary'
    },
    {
      id: 'attraction-bhoora-khon',
      name: 'Bhoora Khon Waterfall',
      description: 'A hidden gem near Madhav Sagar Lake, Bhoora Khon is a beautiful waterfall that cascades into a sacred pool. The spot is revered for its natural Shivling and offers a picturesque setting for relaxation and photography. The sound of the falling water and the lush greenery create a truly refreshing experience.',
      imageId: 'attraction-bhoora-khon-img',
      category: 'Nature and wildlife',
      distance: 'Approx. 4 km',
      directionsUrl: 'https://www.google.com/maps/dir/Hotel+Madhuram,Shivpuri/Bhoora+Khon+Waterfall,Shivpuri'
    },
    {
      id: 'attraction-sultangarh-waterfall',
      name: 'Sultangarh Waterfall',
      description: 'Known for its impressive height and powerful flow, especially during the monsoon season, Sultangarh Waterfall is a popular local attraction. The cascading waters create a spectacular sight amidst the rocky cliffs and verdant landscape, making it an ideal spot for an adventurous day out.',
      imageId: 'attraction-sultangarh-waterfall-img',
      category: 'Nature and wildlife',
      distance: 'Approx. 50 km',
      directionsUrl: 'https://www.google.com/maps/dir/Hotel+Madhuram,Shivpuri/Sultangarh+Waterfall,Shivpuri'
    },
    {
      id: 'attraction-bhadaiya-kund',
      name: 'Bhadaiya Kund',
      description: 'This natural spring is famous for its mineral-rich waters, believed to have therapeutic properties. The kund is a popular spot for picnics and leisurely afternoons, offering a tranquil escape from the hustle and bustle of city life. The surrounding area provides a peaceful atmosphere for relaxation and rejuvenation.',
      imageId: 'attraction-bhadaiya-kund-img',
      category: 'Nature and wildlife',
      distance: 'Approx. 2 km',
      directionsUrl: 'https://www.google.com/maps/dir/Hotel+Madhuram,Shivpuri/Bhadaiya+Kund,Shivpuri'
    },
    // History and architecture
    {
      id: 'attraction-chhatri-scindia',
      name: 'Chhatri of the Scindia Dynasty',
      description: 'These ornate cenotaphs are a stunning example of Hindu-Mughal architectural fusion. Dedicated to the memory of the Scindia rulers, the Chhatris are elaborately decorated with intricate carvings and beautiful pavilions set within a Mughal-style garden, offering a glimpse into the region\'s royal past.',
      imageId: 'attraction-chhatri-scindia-img',
      category: 'History and architecture',
      distance: 'Approx. 1 km',
      directionsUrl: 'https://www.google.com/maps/dir/Hotel+Madhuram,Shivpuri/Chhatri,Shivpuri'
    },
    {
      id: 'attraction-george-castle',
      name: 'George Castle',
      description: 'Perched at the highest point of Madhav National Park, George Castle was built by the Scindia ruler for an overnight halt for the British King George V. Though the king never visited, the castle remains an architectural marvel offering breathtaking panoramic views of the surrounding park and Sakhya Sagar Lake.',
      imageId: 'attraction-george-castle-img',
      category: 'History and architecture',
      distance: 'Approx. 8 km',
      directionsUrl: 'https://www.google.com/maps/dir/Hotel+Madhuram,Shivpuri/George+Castle,Madhav+National+Park'
    },
    {
      id: 'attraction-madhav-palace',
      name: 'Madhav Vilas Palace',
      description: 'Once the summer palace of the Scindia dynasty, this magnificent building showcases colonial architectural influences. Known as the "Mahal," its rose-pink facade, marble floors, and terraces are a sight to behold. Today, it serves as a government building but its regal exterior still speaks of its glorious past.',
      imageId: 'attraction-madhav-palace-img',
      category: 'History and architecture',
      distance: 'Approx. 1.5 km',
      directionsUrl: 'https://www.google.com/maps/dir/Hotel+Madhuram,Shivpuri/Madhav+Vilas+Palace,Shivpuri'
    },
    {
      id: 'attraction-narwar-fort',
      name: 'Narwar Fort',
      description: 'Steeped in history and legend, Narwar Fort stands on a formidable hill in the Shivpuri district. This ancient stronghold has witnessed centuries of history, from the Kachwaha Rajputs to the Mughals and Scindias. Exploring its expansive complex of palaces, temples, and fortifications is like taking a journey back in time.',
      imageId: 'attraction-narwar-fort-img',
      category: 'History and architecture',
      distance: 'Approx. 42 km',
      directionsUrl: 'https://www.google.com/maps/dir/Hotel+Madhuram,Shivpuri/Narwar+Fort'
    },
    {
      id: 'attraction-surwaya-fort',
      name: 'Surwaya Fort',
      description: 'The Surwaya Fort, or Surwaya Gadhi, is a lesser-known but historically significant site. This 11th-century fortress contains remarkable temples and a monastery, showcasing intricate carvings and the architectural prowess of the Chandela dynasty. It offers a quieter, more intimate historical exploration.',
      imageId: 'attraction-surwaya-fort-img',
      category: 'History and architecture',
      distance: 'Approx. 20 km',
      directionsUrl: 'https://www.google.com/maps/dir/Hotel+Madhuram,Shivpuri/Surwaya+Gadhi'
    },
    // Other points of interest
    {
      id: 'attraction-tatya-tope-memorial',
      name: 'Tatya Tope Memorial',
      description: 'This memorial park is dedicated to the memory of Tatya Tope, one of the most notable figures in the Indian Rebellion of 1857. It serves as a place of tribute and a reminder of the region\'s important role in India\'s struggle for independence. The memorial is a site of great historical and national pride.',
      imageId: 'attraction-tatya-tope-memorial-img',
      category: 'Other points of interest',
      distance: 'Approx. 3 km',
      directionsUrl: 'https://www.google.com/maps/dir/Hotel+Madhuram,Shivpuri/Tatya+Tope+Memorial+Park,Shivpuri'
    },
    {
      id: 'attraction-shivpuri-museum',
      name: 'Shivpuri Museum',
      description: 'The District Archaeological Museum in Shivpuri houses a fine collection of artifacts that tell the story of the region\'s rich past. Its galleries display ancient sculptures, coins, and Jain artifacts, providing valuable insights into the cultural and historical heritage of the area.',
      imageId: 'attraction-shivpuri-museum-img',
      category: 'Other points of interest',
      distance: 'Approx. 2 km',
      directionsUrl: 'https://www.google.com/maps/dir/Hotel+Madhuram,Shivpuri/District+Archaeological+Museum,Shivpuri'
    },
    {
      id: 'attraction-banganga',
      name: 'Banganga',
      description: 'A site of great mythological importance, Banganga is believed to be where the legendary warrior Arjuna created a spring of water by shooting an arrow into the ground. A temple now marks this sacred spot, which attracts pilgrims and those interested in the tales of the Mahabharata.',
      imageId: 'attraction-banganga-img',
      category: 'Other points of interest',
      distance: 'Approx. 2.5 km',
      directionsUrl: 'https://www.google.com/maps/dir/Hotel+Madhuram,Shivpuri/Banganga+Temple,Shivpuri'
    },
    {
      id: 'attraction-motisagar-viewpoint',
      name: 'Motisagar Talab Viewpoint',
      description: 'This viewpoint offers stunning, panoramic views of Motisagar Lake and the surrounding landscape. It is a popular spot for locals and tourists alike to enjoy a serene sunset or simply take in the natural beauty of the area. The tranquil atmosphere makes it perfect for a moment of quiet reflection.',
      imageId: 'attraction-motisagar-viewpoint-img',
      category: 'Other points of interest',
      distance: 'Approx. 4 km',
      directionsUrl: 'https://www.google.com/maps/dir/Hotel+Madhuram,Shivpuri/Motisagar+Talab,Shivpuri'
    },
  ];


