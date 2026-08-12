import { useEffect, useState } from "react";
import supabase from "../supabaseClient";



const Gallery = ({ query, refreshCount }) => {
	const [photos, setPhotos] = useState([]);

	useEffect(() => {
	// Fetch photos from Supabase and update the state
		const fetchPhotos = async () => {
				const { data, error } = await supabase.from('photos').select('*');

				if (error) {
					console.error('Error fetching photos:', error);
					return;
				}

			setPhotos(data);
		};

		fetchPhotos();
	}, [refreshCount]);

	const filteredPhotos = photos.filter(photo => {
		const searchIsEmpty = !query;
		if (searchIsEmpty) return true;

		const tagList = photo.tags.toLowerCase().split(',').map(tag => tag.trim());
		const matchesTag = tagList.some(tag => tag.includes(query.toLowerCase()));

		return matchesTag;
	});

	return (
		<section className="gallery">
			{filteredPhotos.map((photo) => (
				<div className="item" key={photo.id}>
					<img src={photo.url} className="item-img" alt={photo.tags} />
				</div>
			))}
		</section>
	);
};

export default Gallery;


