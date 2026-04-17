import React, { useEffect, useRef, useState } from "react";
import { blogCategories, assets } from "../../assets/assets";
import Quill from "quill";
import { useAppContext } from "../../context/AppContext";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";

const EditBlog = () => {
  const { axios } = useAppContext();
  const navigate = useNavigate();
  const { id } = useParams();

  const editorRef = useRef(null);
  const quillRef = useRef(null);

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [title, setTitle] = useState("");
  const [subTitle, setSubTitle] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [category, setCategory] = useState("Startup");
  const [isPublished, setIsPublished] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [initialDescription, setInitialDescription] = useState("");

  const fetchBlog = async () => {
    try {
      const { data } = await axios.get(`/api/blog/${id}`);
      if (!data.success) {
        toast.error(data.message);
        return;
      }

      const blog = data.blog;
      setTitle(blog.title || "");
      setSubTitle(blog.subTitle || "");
      setAuthorName(blog.authorName || "");
      setCategory(blog.category || "Startup");
      setIsPublished(blog.isPublished || false);
      setImagePreview(blog.image || null);
      const desc = blog.description || "";
      setInitialDescription(desc);
      if (quillRef.current) {
        quillRef.current.root.innerHTML = desc;
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!quillRef.current && editorRef.current) {
      quillRef.current = new Quill(editorRef.current, { theme: "snow" });
      if (initialDescription) {
        quillRef.current.root.innerHTML = initialDescription;
      }
    }
  }, [initialDescription]);

  useEffect(() => {
    fetchBlog();
  }, [id]);

  useEffect(() => {
    if (quillRef.current && initialDescription) {
      quillRef.current.root.innerHTML = initialDescription;
    }
  }, [initialDescription]);

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    setIsUpdating(true);

    const contentHTML = quillRef.current?.root?.innerHTML || "";
    const contentText = quillRef.current?.getText?.().trim?.() || "";

    if (!title || !authorName || !category || !contentText) {
      toast.error("Title, Author, category, and description are required");
      setIsUpdating(false);
      return;
    }

    try {
      const blog = {
        title,
        subTitle,
        authorName,
        description: contentHTML,
        category,
        isPublished,
      };

      const formData = new FormData();
      formData.append("blog", JSON.stringify(blog));
      if (image) formData.append("image", image);

      const { data } = await axios.put(`/api/blog/${id}`, formData);

      if (data.success) {
        toast.success(data.message);
        navigate("/admin/listBlog");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return <div className="p-8">Loading blog data...</div>;
  }

  return (
    <form onSubmit={onSubmitHandler} className="flex-1 bg-blue-50/50 text-gray-600 h-full overflow-scroll">
      <div className="bg-white w-full max-w-3xl p-4 md:p-10 sm:m-10 shadow rounded">
        <p>Edit Blog Thumbnail (optional update)</p>
        <label htmlFor="image">
          <img
            src={image ? URL.createObjectURL(image) : (imagePreview || assets.upload_area)}
            alt=""
            className="mt-2 h-1/6 rounded cursor-pointer"
          />
          <input
            onChange={(e) => setImage(e.target.files[0])}
            type="file"
            id="image"
            hidden
          />
        </label>

        <p className="mt-4">Blog title</p>
        <input
          type="text"
          placeholder="Type here"
          required
          className="w-full max-w-lg mt-2 p-2 border border-gray-300 outline-none rounded"
          onChange={(e) => setTitle(e.target.value)}
          value={title}
        />

        <p className="mt-4">Sub title</p>
        <input
          type="text"
          placeholder="Type here"
          className="w-full max-w-lg mt-2 p-2 border border-gray-300 outline-none rounded"
          onChange={(e) => setSubTitle(e.target.value)}
          value={subTitle}
        />

        <p className="mt-4">Author Name</p>
        <input
          type="text"
          placeholder="Type here"
          required
          className="w-full max-w-lg mt-2 p-2 border border-gray-300 outline-none rounded"
          onChange={(e) => setAuthorName(e.target.value)}
          value={authorName}
        />

        <p className="mt-4">Blog Description</p>
        <div className="max-w-lg min-h-80 pb-16 sm:pb-10 pt-2 relative border border-gray-300 rounded">
          <div ref={editorRef} className="h-full" />
        </div>

        <p className="mt-4">Blog Category</p>
        <select
          onChange={(e) => setCategory(e.target.value)}
          name="category"
          className="mt-2 px-3 py-2 border text-gray-500 border-gray-300 outline-none rounded"
          value={category}
        >
          <option value="">Select category</option>
          {blogCategories.map((item, index) => {
            return (
              <option key={index} value={item}>
                {item}
              </option>
            );
          })}
        </select>

        <div className="flex gap-2 mt-4">
          <p>Publish</p>
          <input
            type="checkbox"
            checked={isPublished}
            className="scale-125 cursor-pointer"
            onChange={(e) => setIsPublished(e.target.checked)}
          />
        </div>

        <button
          disabled={isUpdating}
          type="submit"
          className="mt-4 w-40 h-10 bg-primary text-white rounded cursor-pointer text-sm"
        >
          {isUpdating ? "Updating..." : "Update Blog"}
        </button>
      </div>
    </form>
  );
};

export default EditBlog;
