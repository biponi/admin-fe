import axios from "./axios";
import config from "../utils/config";
import { handleApiError } from ".";
import { ColorSwatch } from "@/utils/colorLibrary";

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/** Every saved color, including the ones that need a check */
export const getColors = async (): Promise<ApiResponse<ColorSwatch[]>> => {
  try {
    const response = await axios.get<any>(config.product.colors());
    return { success: true, data: response.data?.data };
  } catch (error: any) {
    return handleApiError(error);
  }
};

/** What a new name looks like. Nothing is saved; `data` is null when unknown */
export const previewColor = async (
  name: string,
): Promise<ApiResponse<ColorSwatch | null>> => {
  try {
    const response = await axios.post<any>(config.product.colorPreview(), { name });
    return { success: true, data: response.data?.data };
  } catch (error: any) {
    return handleApiError(error);
  }
};

/** Set a color by hand, for every product that uses this name */
export const saveColor = async (
  data: Pick<ColorSwatch, "label" | "family" | "kind" | "hexes"> & { name: string },
): Promise<ApiResponse<ColorSwatch>> => {
  try {
    const response = await axios.put<any>(config.product.colors(), data);
    return { success: true, data: response.data?.data };
  } catch (error: any) {
    return handleApiError(error);
  }
};
