package com.crashmap.back_end.dto;

public class BoroughDTO {

    private String name;
    private boolean innerLondon;

    public BoroughDTO() {}

    public BoroughDTO(String name, boolean innerLondon) {
        this.name = name;
        this.innerLondon = innerLondon;
    }

    // Getters
    public String getName() {
        return name;
    }

    public boolean isInnerLondon() {
        return innerLondon;
    }

    // Setters
    public void setName(String name) {
        this.name = name;
    }

    public void setInnerLondon(boolean innerLondon) {
        this.innerLondon = innerLondon;
    }
}
