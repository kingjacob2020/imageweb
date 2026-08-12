//upload file to stroage
//get public URL
//insert the row

import supabase from "../supabaseClient";



const Upload = ({ onUploadComplete }) => {

    const handleUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;
        const fileName = Date.now() + '-' + file.name;
  

        const { error } = await supabase.storage
        .from('photos')
        .upload(fileName, file);

        if (error) {
        console.error('Error uploading file:', error);
        return;
    }
      
        const {data: urlData } = supabase.storage
        .from('photos')
        .getPublicUrl(fileName);




        const { error: insertError } = await supabase.from('photos').insert({
            url: urlData.publicUrl,
            tags: 'untagged'
        });

        if (insertError) {
            console.error('Error inserting photo:', insertError);
            return;
        }

        onUploadComplete();
    };



    return (
        <input type="file" accept="image/*" onChange={handleUpload} />
    );
    
};

export default Upload;