//upload file to stroage
//get public URL
//ask the backend for tags
//insert the row

import { useRef, useState } from "react";
import supabase from "../supabaseClient";



const TAG_URL = "http://localhost:3000/tag";

// Asks the backend to tag the photo.
// Always returns a string and never throws: if anything goes wrong,
// the photo is saved as 'untagged' so the upload isn't lost.
const getTags = async (file) => {
    try {
        const bytes = await file.bytes();
        const imageBase64 = bytes.toBase64();

        const response = await fetch(TAG_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image: imageBase64 })
        });

        if (!response.ok) {
            const errorBody = await response.json();
            console.error('Error tagging photo:', errorBody.error);
            return 'untagged';
        }

        const tagList = await response.json();

        if (tagList.length === 0) {
            return 'untagged';
        }

        return tagList.join(', ');
    } catch (error) {
        console.error('Error tagging photo:', error);
        return 'untagged';
    }
};

const Upload = ({ onUploadComplete }) => {
    // 'idle', 'uploading', 'done' or 'failed'
    const [status, setStatus] = useState('idle');
    // A reference to the hidden file input, so the button can open it
    const fileInputRef = useRef(null);

    const handleUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;
        const fileName = Date.now() + '-' + file.name;

        // Clear the input so choosing the same file again still triggers onChange
        event.target.value = '';

        setStatus('uploading');

        const { error } = await supabase.storage
        .from('photos')
        .upload(fileName, file);

        if (error) {
        console.error('Error uploading file:', error);
        setStatus('failed');
        return;
    }

        const {data: urlData } = supabase.storage
        .from('photos')
        .getPublicUrl(fileName);




        const tags = await getTags(file);

        const { error: insertError } = await supabase.from('photos').insert({
            url: urlData.publicUrl,
            tags: tags
        });

        if (insertError) {
            console.error('Error inserting photo:', insertError);
            setStatus('failed');
            return;
        }

        setStatus('done');
        onUploadComplete();
    };

    const isUploading = status === 'uploading';

    return (
        <div className="upload-row">
            <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleUpload}
                hidden
            />
            <button
                type="button"
                className="upload-button"
                disabled={isUploading}
                onClick={() => fileInputRef.current.click()}
            >
                {isUploading ? 'Uploading…' : '+ Add photo'}
            </button>
            {status === 'uploading' && <p className="upload-status" role="status">Uploading photo…</p>}
            {status === 'done' && <p className="upload-status" role="status">Photo uploaded.</p>}
            {status === 'failed' && <p className="upload-status upload-failed" role="status">Upload failed. Try again.</p>}
        </div>
    );

};

export default Upload;