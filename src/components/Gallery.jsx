import { useEffect, useState } from "react";
import supabase from "../supabaseClient";



const Gallery = ({ query, refreshCount, onTagClick }) => {
	const [photos, setPhotos] = useState([]);
	const [hasLoaded, setHasLoaded] = useState(false);

	useEffect(() => {
	// Fetch photos from Supabase and update the state
		const fetchPhotos = async () => {
				const { data, error } = await supabase
					.from('photos')
					.select('*')
					.order('created_at', { ascending: false });

				if (error) {
					console.error('Error fetching photos:', error);
					return;
				}

			setPhotos(data);
			setHasLoaded(true);
		};

		fetchPhotos();
	}, [refreshCount]);

	// Delete a photo: the row first, then the file in Storage
	const handleDelete = async (photo) => {
		const confirmed = window.confirm('Delete this photo? This cannot be undone.');
		if (!confirmed) return;

		// .select() makes Supabase return the rows it deleted, so we can tell
		// when nothing was deleted (for example if the database refuses it).
		const { data: deletedRows, error } = await supabase
			.from('photos')
			.delete()
			.eq('id', photo.id)
			.select();

		if (error) {
			console.error('Error deleting photo:', error);
			return;
		}

		if (deletedRows.length === 0) {
			console.error('Photo was not deleted (the database refused it):', photo.id);
			return;
		}

		// The file name is the last part of the public URL
		const fileName = decodeURIComponent(photo.url.split('/').pop());
		const { data: removedFiles, error: storageError } = await supabase.storage
			.from('photos')
			.remove([fileName]);

		// Like the row delete, Storage can refuse by returning no error and no files
		if (storageError || removedFiles.length === 0) {
			console.error('Photo row deleted, but removing the file failed:', fileName, storageError);
		}

		setPhotos(photos.filter(p => p.id !== photo.id));
	};

	const filteredPhotos = photos.filter(photo => {
		const searchIsEmpty = !query;
		if (searchIsEmpty) return true;

		const tagList = photo.tags.toLowerCase().split(',').map(tag => tag.trim());
		const matchesTag = tagList.some(tag => tag.includes(query.toLowerCase()));

		return matchesTag;
	});

	// Only show an empty message once the first fetch has finished,
	// otherwise "No photos yet" flashes while the photos are still loading.
	const galleryIsEmpty = hasLoaded && photos.length === 0;
	const searchHasNoMatches = hasLoaded && photos.length > 0 && filteredPhotos.length === 0;

	if (galleryIsEmpty) {
		return (
			<div className="empty-state">
				<p className="empty-title">No photos yet</p>
				<p className="empty-hint">Use Add photo to upload your first one. It gets tagged automatically.</p>
			</div>
		);
	}

	if (searchHasNoMatches) {
		return (
			<div className="empty-state">
				<p className="empty-title">No photos match “{query}”</p>
				<p className="empty-hint">Try another tag, or clear the search.</p>
			</div>
		);
	}

	return (
		<section className="gallery">
			{filteredPhotos.map((photo) => {
				const tagList = photo.tags.split(',').map(tag => tag.trim());
				const isUntagged = photo.tags === 'untagged';

				return (
					<div key={photo.id}>
						<div className="item">
							<img src={photo.url} className="item-image" alt={photo.tags} />
							<button
								type="button"
								className="delete-button"
								aria-label="Delete photo"
								onClick={() => handleDelete(photo)}
							>
								Delete
							</button>
						</div>
						{isUntagged ? (
							<p className="item-tags">untagged</p>
						) : (
							<div className="tag-list">
								{tagList.map((tag) => (
									<button
										type="button"
										className="tag-chip"
										key={tag}
										onClick={() => onTagClick(tag)}
									>
										{tag}
									</button>
								))}
							</div>
						)}
					</div>
				);
			})}
		</section>
	);
};

export default Gallery;


