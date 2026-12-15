package com.projectshopbando.shopbandoapi.dtos.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CategoryCreateReq {
    @NotBlank(message = "Category name must not empty")
    private String name;

    @NotBlank(message = "Image URL must not empty")
    private String imageUrl;

    @NotBlank(message = "Description must not empty")
    private String description;

    @NotNull(message = "isDisabled must not null")
    private Boolean isDisabled;
}
