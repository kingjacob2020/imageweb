import { useState } from "react";


const mockPhotos = [
	{ id: 1, imageUrl: "https://picsum.photos/400/400?random=1", tags: ['beach' , 'sunset'] },
	{ id: 2, imageUrl: "https://picsum.photos/400/400?random=2", tags: ['mountains' , 'hiking'] },
	{ id: 3, imageUrl: "https://picsum.photos/400/400?random=3", tags: ['city' , 'night'] },
	{ id: 4, imageUrl: "https://picsum.photos/400/400?random=4", tags: ['forest' , 'trees'] },
	{ id: 5, imageUrl: "https://picsum.photos/400/400?random=5", tags: ['ocean' , 'waves'] },
	{ id: 6, imageUrl: "https://picsum.photos/400/400?random=6", tags: ['desert' , 'sand'] },
];

const Gallery = ({ query }) => {
	const [photos, setPhotos] = useState(mockPhotos);

	const filteredPhotos = photos.filter(photo => {
		const searchIsEmpty = !query;
		if (searchIsEmpty) return true;

		const matchesTag = photo.tags.some( tag =>{
			return tag.includes(query.toLowerCase());
		});

		return matchesTag;
	});

	return (
		<section className="gallery">
			{filteredPhotos.map((photo) => (
				<div className="item" key={photo.id}>
					<img src={photo.imageUrl} className="item-img" alt={photo.tags.join(', ')} />
				</div>
			))}
		</section>
	);
};

export default Gallery;


