import React from "react";
import { Link } from "react-router";

const Table = ({ videos = [] }) => {
  return (
    <div className="container mx-auto overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
      <table className="min-w-full border-collapse text-left text-sm">
        <thead className="border-b bg-gray-50 font-medium text-gray-900">
          <tr>
            <th className="px-4 py-3">#</th>
            <th className="px-4 py-3">Title</th>
            <th className="px-4 py-3">Thumbnail</th>
            <th className="px-4 py-3">Views</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 bg-white">
          {videos.length === 0 ? (
            <tr>
              <td colSpan="5" className="px-4 py-6 text-center text-gray-500">
                You haven't uploaded any videos yet.
              </td>
            </tr>
          ) : (
            videos.map((video, index) => (
              <tr key={video._id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{index + 1}</td>
                <td className="px-4 py-3 text-gray-700 font-medium">{video.title}</td>
                <td className="px-4 py-3">
                  <img
                    src={video.imageLink}
                    alt={video.title}
                    className="h-12 w-20 rounded-md object-cover border border-gray-200"
                  />
                </td>
                <td className="px-4 py-3 text-gray-600">{video.views || 0}</td>
                <td className="px-4 py-3 text-right">
                  <Link
                    to={`/videos/${video._id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 transition"
                  >
                    Watch
                  </Link>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
