import fs from 'fs'
import imagekit from '../configs/imagekit.js';
import Blog from '../models/Blog.js';
import Comment from '../models/Comment.js';
import main from '../configs/gemini.js';

export const addBlog = async (req, res) => {
  try {
    const {title, subTitle, description, category, authorName, isPublished} = JSON.parse(req.body.blog);
    const imageFile = req.file;

    // Check if all fileds are present
    if(!title || !description || !category || !authorName || !imageFile) {
      return res.json({success: false, message: "Missing required fileds"})
    }

    const fileBuffer = fs.readFileSync(imageFile.path)

    // Upload image to ImageKit:
    const response = await imagekit.upload({
      file: fileBuffer,
      fileName: imageFile.originalname,
      folder: "/blogs"
    })

    // Optimization through imagekit URL transformation:
    const optimizedImageUrl = imagekit.url({
      path: response.filePath,
      transformation: [
        {quality: 'auto'}, // Auto compression
        {format: 'webp'}, // Convert to modern format
        {width: '1280'} // Width resizing
      ]
    });

    const image = optimizedImageUrl;
    await Blog.create({title, subTitle, description, category, authorName, image, isPublished})

    res.json({success: true, message: "Blog added successfully"})

  } catch (error) {
    res.json({success: false, message: error.message})
  }
}

export const getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({isPublished: true})
    res.json({success: true, blogs})
  } catch (error) {
    res.json({success: false, message: error.message})
  }
}

export const getBlogById = async (req, res) => {
  try {
    const { blogId } = req.params;
    const blog = await Blog.findById(blogId)
    if (!blog) {
      return res.json({success: false, message: "Blog not found"})
    }
    res.json({success: true, blog}) // res.json({success: true, message: blog})
  } catch (error) {
    res.json({success: false, message: error.message})
  }
}

export const updateBlogById = async (req, res) => {
  try {
    const { blogId } = req.params;
    const { title, subTitle, description, category, authorName, isPublished } = JSON.parse(req.body.blog);

    if (!title || !description || !category || !authorName) {
      return res.json({ success: false, message: "Missing required fields" });
    }

    const updateObj = {
      title,
      subTitle,
      description,
      category,
      authorName,
      isPublished,
    };

    if (req.file) {
      const fileBuffer = fs.readFileSync(req.file.path);
      const response = await imagekit.upload({
        file: fileBuffer,
        fileName: req.file.originalname,
        folder: "/blogs",
      });
      updateObj.image = imagekit.url({
        path: response.filePath,
        transformation: [{ quality: "auto" }, { format: "webp" }, { width: "1280" }],
      });
    }

    const updatedBlog = await Blog.findByIdAndUpdate(blogId, updateObj, { new: true });
    if (!updatedBlog) {
      return res.json({ success: false, message: "Blog not found" });
    }

    res.json({ success: true, message: "Blog updated successfully", blog: updatedBlog });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
}

// Controller function to delete a blog: 
export const deleteBlogById = async (req, res) => {
  try {
    const { id } = req.body;
    await Blog.findByIdAndDelete(id);

    // Delete all comment associated with this blog:
    await Comment.deleteMany({blog: id});

    res.json({success: true, message: "Blog deleted successfully"})
  } catch (error) {
    res.json({success: false, message: error.message})
  }
}

export const togglePublish = async (req, res) => {
  try {
    const { id } = req.body;
    const blog = await Blog.findById(id)
    blog.isPublished = !blog.isPublished;
    await blog.save();
    res.json({success: true, message: "Blog status updated"})
  } catch (error) {
    res.json({success: false, message: error.message})
  }
}

// Add comment:

export const addComment = async (req, res) => {
  try {
    const {blog, name, content} = req.body
    await Comment.create({blog, name, content});
    res.json({success: true, message: "Comment added for review"})
  } catch (error) {
    res.json({success: false, message: error.message})
  }
}

// Give comment data

export const getBlogComments = async (req, res) => {
  try {
    const {blogId} = req.body;
    const comments = await Comment.find({blog: blogId, isApproved: true}).sort({createdAt: -1});
    res.json({success: true, comments}) //res.json({success: true, message: comments})
  } catch (error) {
    res.json({success: false, message: error.message})
  }
}

// Generate Content using gemini:

export const generateContent = async (req, res) => {
  try {
    const {prompt} = req.body;
    const content = await main(prompt + 'Generate a blog content for this topic in simple text format')
    res.json({success: true, content})
  } catch (error) {
    res.json({success: false, message: error.message})
  }
}